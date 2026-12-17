import { describe, expect, it } from "vitest";
import { canReserve, remainingSlots } from "@/lib/limits";

describe("remainingSlots", () => {
  it("counts down and never goes negative", () => {
    expect(remainingSlots(5, 0)).toBe(5);
    expect(remainingSlots(5, 3)).toBe(2);
    expect(remainingSlots(5, 7)).toBe(0);
  });
});

describe("canReserve", () => {
  it("allows when posting is on and a slot is free", () => {
    expect(canReserve({ postingEnabled: true, photoCount: 4, limit: 5 })).toEqual({
      ok: true,
    });
  });
  it("refuses when posting is off", () => {
    expect(canReserve({ postingEnabled: false, photoCount: 0, limit: 5 })).toEqual({
      ok: false,
      reason: "closed",
    });
  });
  it("refuses at the limit", () => {
    expect(canReserve({ postingEnabled: true, photoCount: 5, limit: 5 })).toEqual({
      ok: false,
      reason: "limit",
    });
  });
});
