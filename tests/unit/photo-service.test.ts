import { describe, expect, it, vi } from "vitest";
import { uploadPhoto, type UploadDeps } from "@/features/upload/photo-service";

const input = {
  buffer: Buffer.from("x"),
  uid: "u1",
  contentType: "image/jpeg",
  width: 10,
  height: 5,
};
const stored = { publicId: "p", url: "u", width: 10, height: 5, bytes: 1 };

function makeDeps(overrides: Partial<UploadDeps> = {}): UploadDeps {
  return {
    reserve: vi.fn().mockResolvedValue({ ok: true }),
    release: vi.fn().mockResolvedValue(undefined),
    store: {
      upload: vi.fn().mockResolvedValue(stored),
      destroy: vi.fn().mockResolvedValue(undefined),
    },
    commit: vi.fn().mockResolvedValue("photo1"),
    ...overrides,
  };
}

describe("uploadPhoto", () => {
  it("reserves, stores and commits", async () => {
    const deps = makeDeps();
    expect(await uploadPhoto(deps, input)).toEqual({ ok: true, id: "photo1", stored });
    expect(deps.release).not.toHaveBeenCalled();
  });

  it("refuses when posting is closed or the limit is reached, without storing", async () => {
    const closed = makeDeps({
      reserve: vi.fn().mockResolvedValue({ ok: false, reason: "closed" }),
    });
    expect(await uploadPhoto(closed, input)).toMatchObject({ ok: false, status: 403 });
    const full = makeDeps({
      reserve: vi.fn().mockResolvedValue({ ok: false, reason: "limit" }),
    });
    expect(await uploadPhoto(full, input)).toMatchObject({ ok: false, status: 409 });
    expect(full.store.upload).not.toHaveBeenCalled();
  });

  it("releases the slot when the store fails", async () => {
    const deps = makeDeps({
      store: { upload: vi.fn().mockRejectedValue(new Error("net")), destroy: vi.fn() },
    });
    expect(await uploadPhoto(deps, input)).toMatchObject({ ok: false, status: 500 });
    expect(deps.release).toHaveBeenCalledWith("u1");
    expect(deps.store.destroy).not.toHaveBeenCalled();
  });

  it("destroys the file and releases the slot when commit fails", async () => {
    const deps = makeDeps({ commit: vi.fn().mockRejectedValue(new Error("db")) });
    expect(await uploadPhoto(deps, input)).toMatchObject({ ok: false, status: 500 });
    expect(deps.store.destroy).toHaveBeenCalledWith("p");
    expect(deps.release).toHaveBeenCalledWith("u1");
  });
});
