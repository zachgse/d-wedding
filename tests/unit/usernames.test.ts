import { describe, expect, it } from "vitest";
import { adminEmail, guestEmail, initials, normalizeUsername } from "@/lib/usernames";

describe("usernames", () => {
  it("normalises case and whitespace", () => {
    expect(normalizeUsername("  JuanD_1 ")).toBe("juand_1");
  });
  it("builds separate guest and admin emails", () => {
    expect(guestEmail("Juan", "ev")).toBe("juan@guests.ev.local");
    expect(adminEmail("Couple", "ev")).toBe("couple@admin.ev.local");
  });
  it("builds initials", () => {
    expect(initials("Juan Dela Cruz")).toBe("JC");
    expect(initials("juan")).toBe("J");
    expect(initials("  ")).toBe("?");
  });
});
