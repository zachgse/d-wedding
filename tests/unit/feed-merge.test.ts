import { describe, expect, it } from "vitest";
import { mergeFeed } from "@/features/feed/feed-merge";
import type { ClientPhoto } from "@/features/feed/types";

const photo = (id: string, ms: number): ClientPhoto => ({
  id,
  authorName: "A",
  publicId: id,
  url: id,
  width: 1,
  height: 1,
  likeCount: 0,
  createdAt: { toMillis: () => ms } as ClientPhoto["createdAt"],
});

describe("mergeFeed", () => {
  it("orders newest first and prefers live over older duplicates", () => {
    const live = [photo("c", 30), photo("b", 20)];
    const older = new Map([
      ["b", photo("b", 20)],
      ["a", photo("a", 10)],
    ]);
    expect(mergeFeed(live, older, new Set()).map((p) => p.id)).toEqual(["c", "b", "a"]);
  });
  it("hides held live photos until shown", () => {
    const live = [photo("c", 30), photo("b", 20)];
    expect(mergeFeed(live, new Map(), new Set(["c"])).map((p) => p.id)).toEqual(["b"]);
  });
});
