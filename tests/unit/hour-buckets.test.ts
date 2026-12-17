import { describe, expect, it } from "vitest";
import { hourBuckets } from "@/features/admin-dashboard/hour-buckets";

const H = 3_600_000;

describe("hourBuckets", () => {
  it("covers the first photo's hour through now", () => {
    const now = 10 * H + 1000;
    const b = hourBuckets(7 * H + 5, now);
    expect(b.map((x) => x.start)).toEqual([7 * H, 8 * H, 9 * H, 10 * H]);
    expect(b[0].end).toBe(8 * H);
  });
  it("caps at 24 buckets ending at the current hour", () => {
    const b = hourBuckets(0, 100 * H + 5);
    expect(b).toHaveLength(24);
    expect(b[23].start).toBe(100 * H);
  });
  it("gives one bucket when the first photo is this hour", () => {
    expect(hourBuckets(5 * H + 10, 5 * H + 500)).toHaveLength(1);
  });
});
