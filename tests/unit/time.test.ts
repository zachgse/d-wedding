import { describe, expect, it } from "vitest";
import { relativeTime } from "@/lib/time";

describe("relativeTime", () => {
  const now = 1_000_000_000_000;
  it("formats ranges", () => {
    expect(relativeTime(now - 10_000, now)).toBe("just now");
    expect(relativeTime(now - 5 * 60_000, now)).toBe("5 min ago");
    expect(relativeTime(now - 3 * 3_600_000, now)).toBe("3 h ago");
    expect(relativeTime(now - 2 * 86_400_000, now)).toBe("2 d ago");
  });
  it("never shows a negative time", () => {
    expect(relativeTime(now + 5000, now)).toBe("just now");
  });
});
