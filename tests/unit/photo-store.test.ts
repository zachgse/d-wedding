import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { thumbUrl } from "@/lib/image-url";

vi.mock("@/lib/env", () => ({ env: { EVENT_ID: "ev" } }));

describe("fake photo store", () => {
  let store: Awaited<ReturnType<typeof load>>;
  const load = async () => (await import("@/lib/photo-store/fake")).createFakeStore();
  const ids: string[] = [];

  beforeAll(async () => {
    store = await load();
  });
  afterAll(async () => {
    for (const id of ids) await store.destroy(id);
  });

  it("stores a file and removes it again", async () => {
    const { fakeFilePath } = await import("@/lib/photo-store/fake");
    const stored = await store.upload({
      buffer: Buffer.from("x"),
      uid: "u1",
      contentType: "image/jpeg",
      width: 10,
      height: 5,
    });
    ids.push(stored.publicId);
    expect(stored.publicId).toMatch(/^fake\/ev\/[0-9a-f-]{36}$/);
    const id = stored.publicId.split("/").pop()!;
    expect(existsSync(fakeFilePath(id))).toBe(true);
    await store.destroy(stored.publicId);
    expect(existsSync(fakeFilePath(id))).toBe(false);
  });
});

describe("thumbUrl", () => {
  it("builds a Cloudinary transformation URL", () => {
    expect(thumbUrl({ publicId: "d-wedding/ev/u/p", url: "x" }, "demo")).toBe(
      "https://res.cloudinary.com/demo/image/upload/c_limit,w_600,f_auto,q_auto/d-wedding/ev/u/p",
    );
  });
  it("uses the url for fake photos", () => {
    expect(thumbUrl({ publicId: "fake/ev/u/1", url: "/api/fake-photo/1" }, "demo")).toBe(
      "/api/fake-photo/1",
    );
  });
});
