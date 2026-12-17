import { describe, expect, it } from "vitest";
import {
  canLock,
  canPick,
  canReorder,
  canUnlock,
  nextReveal,
  ordinal,
  revealOrder,
  revealStatusAfter,
  togglePickIds,
} from "@/lib/winners";

const open = { photoIds: ["a", "b"], locked: false, revealedCount: 0 };

describe("togglePickIds", () => {
  it("appends and removes", () => {
    expect(togglePickIds(open, "c", 3)).toEqual({
      ok: true,
      photoIds: ["a", "b", "c"],
      picked: true,
    });
    expect(togglePickIds(open, "a", 3)).toEqual({
      ok: true,
      photoIds: ["b"],
      picked: false,
    });
  });
  it("refuses past the limit", () => {
    expect(togglePickIds(open, "c", 2)).toEqual({ ok: false, reason: "limit" });
    expect(canPick(open, "c", 2)).toBe(false);
  });
  it("refuses when locked", () => {
    expect(togglePickIds({ ...open, locked: true }, "a", 5)).toEqual({
      ok: false,
      reason: "locked",
    });
  });
});

describe("canReorder", () => {
  it("accepts a permutation", () => {
    expect(canReorder(open, ["b", "a"])).toEqual({ ok: true });
  });
  it("refuses a changed, duplicated or locked set", () => {
    expect(canReorder(open, ["a", "c"])).toEqual({ ok: false, reason: "mismatch" });
    expect(canReorder(open, ["a", "a"])).toEqual({ ok: false, reason: "mismatch" });
    expect(canReorder(open, ["a"])).toEqual({ ok: false, reason: "mismatch" });
    expect(canReorder({ ...open, locked: true }, ["b", "a"])).toEqual({
      ok: false,
      reason: "locked",
    });
  });
});

describe("lock and unlock", () => {
  it("needs picks to lock", () => {
    expect(canLock(open)).toBe(true);
    expect(canLock({ ...open, photoIds: [] })).toBe(false);
    expect(canLock({ ...open, locked: true })).toBe(false);
  });
  it("unlocks only before the first reveal", () => {
    expect(canUnlock({ ...open, locked: true })).toBe(true);
    expect(canUnlock({ ...open, locked: true, revealedCount: 1 })).toBe(false);
    expect(canUnlock(open)).toBe(false);
  });
});

describe("reveal", () => {
  const locked = { photoIds: ["w1", "w2", "w3"], locked: true, revealedCount: 0 };
  it("orders last place first", () => {
    expect(revealOrder(locked.photoIds)).toEqual([
      { rank: 3, photoId: "w3" },
      { rank: 2, photoId: "w2" },
      { rank: 1, photoId: "w1" },
    ]);
  });
  it("walks from last to first then stops", () => {
    expect(nextReveal(locked)).toEqual({ rank: 3, photoId: "w3" });
    expect(nextReveal({ ...locked, revealedCount: 2 })).toEqual({
      rank: 1,
      photoId: "w1",
    });
    expect(nextReveal({ ...locked, revealedCount: 3 })).toBeNull();
  });
  it("refuses when not locked", () => {
    expect(nextReveal({ ...locked, locked: false })).toBeNull();
  });
  it("reports done after the last", () => {
    expect(revealStatusAfter(3, 2)).toBe("revealing");
    expect(revealStatusAfter(3, 3)).toBe("done");
  });
  it("formats ordinals", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal)).toEqual([
      "1st",
      "2nd",
      "3rd",
      "4th",
      "11th",
      "12th",
      "13th",
      "21st",
      "22nd",
    ]);
  });
});
