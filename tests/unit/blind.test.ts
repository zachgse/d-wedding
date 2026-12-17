import { describe, expect, it } from "vitest";
import { toBlindPhoto } from "@/lib/blind";
import type { PhotoDoc } from "@/lib/types";

const doc: PhotoDoc = {
  uid: "u1",
  authorName: "Juan Dela Cruz",
  publicId: "d-wedding/ev/u1/p1",
  url: "https://res.cloudinary.com/x/p1.jpg",
  width: 1600,
  height: 1200,
  bytes: 500000,
  likeCount: 12,
  createdAt: { toMillis: () => 1700000000000 },
};

describe("toBlindPhoto", () => {
  it("keeps only the blind fields", () => {
    expect(toBlindPhoto("p1", doc)).toEqual({
      id: "p1",
      publicId: doc.publicId,
      url: doc.url,
      width: 1600,
      height: 1200,
      createdAt: 1700000000000,
    });
  });
  it("never leaks owner or like data even when given a full doc", () => {
    const out = JSON.stringify(toBlindPhoto("p1", doc));
    expect(out).not.toMatch(/uid|authorName|likeCount|Juan|bytes/);
  });
});
