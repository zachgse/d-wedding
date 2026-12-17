import { describe, expect, it, vi } from "vitest";
import { deletePhotoCore, type DeleteDeps } from "@/features/drive/delete-service";

const actor = { uid: "u1", admin: false };

function makeDeps(overrides: Partial<DeleteDeps> = {}): DeleteDeps {
  return {
    removePhoto: vi.fn().mockResolvedValue({ status: "ok", publicId: "pid" }),
    deleteLikes: vi.fn().mockResolvedValue(undefined),
    destroyFile: vi.fn().mockResolvedValue(undefined),
    log: vi.fn(),
    ...overrides,
  };
}

describe("deletePhotoCore", () => {
  it("does not tell a guest that their photo is a winner", async () => {
    const deps = makeDeps({
      removePhoto: vi.fn().mockResolvedValue({ status: "picked" }),
    });
    const guest = await deletePhotoCore(deps, actor, "p1");
    expect(JSON.stringify(guest)).not.toMatch(/winner/i);
    const admin = await deletePhotoCore(deps, { uid: "a", admin: true }, "p1");
    expect(JSON.stringify(admin)).toMatch(/winner/i);
  });

  it("removes the doc, then likes, then the file", async () => {
    const deps = makeDeps();
    expect(await deletePhotoCore(deps, actor, "p1")).toEqual({ ok: true });
    expect(deps.deleteLikes).toHaveBeenCalledWith("p1");
    expect(deps.destroyFile).toHaveBeenCalledWith("pid");
  });

  it.each(["not-found", "forbidden", "closed", "picked"] as const)(
    "stops on %s without cleanup",
    async (status) => {
      const deps = makeDeps({ removePhoto: vi.fn().mockResolvedValue({ status }) });
      const res = await deletePhotoCore(deps, actor, "p1");
      expect(res.ok).toBe(false);
      expect(deps.deleteLikes).not.toHaveBeenCalled();
      expect(deps.destroyFile).not.toHaveBeenCalled();
    },
  );

  it("still succeeds and logs when cleanup fails", async () => {
    const deps = makeDeps({ destroyFile: vi.fn().mockRejectedValue(new Error("x")) });
    expect(await deletePhotoCore(deps, actor, "p1")).toEqual({ ok: true });
    expect(deps.log).toHaveBeenCalled();
  });
});
