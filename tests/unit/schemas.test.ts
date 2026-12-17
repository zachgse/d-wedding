import { describe, expect, it } from "vitest";
import {
  loginSchema,
  revealDocSchema,
  settingsPatchSchema,
  signUpSchema,
  uploadMetaSchema,
} from "@/lib/schemas";

describe("signUpSchema", () => {
  const ok = { name: " Juan D ", username: "Juan_1", password: "secret1", code: "rose" };
  it("trims and lowercases", () => {
    const r = signUpSchema.parse(ok);
    expect(r.name).toBe("Juan D");
    expect(r.username).toBe("juan_1");
  });
  it("rejects bad usernames, short passwords and long names", () => {
    expect(signUpSchema.safeParse({ ...ok, username: "ab" }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...ok, username: "has space" }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...ok, password: "12345" }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...ok, name: "x".repeat(51) }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...ok, name: "  " }).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("requires both fields", () => {
    expect(loginSchema.safeParse({ username: "juan", password: "" }).success).toBe(false);
  });
});

describe("uploadMetaSchema", () => {
  it("accepts a small jpeg and rejects other types or big files", () => {
    expect(
      uploadMetaSchema.safeParse({
        type: "image/jpeg",
        size: 1000,
        width: "1600",
        height: 900,
      }).success,
    ).toBe(true);
    expect(
      uploadMetaSchema.safeParse({ type: "image/png", size: 1000, width: 1, height: 1 })
        .success,
    ).toBe(false);
    expect(
      uploadMetaSchema.safeParse({
        type: "image/jpeg",
        size: 5 * 1024 * 1024,
        width: 1,
        height: 1,
      }).success,
    ).toBe(false);
  });
});

describe("settingsPatchSchema", () => {
  it("needs at least one field", () => {
    expect(settingsPatchSchema.safeParse({}).success).toBe(false);
    expect(settingsPatchSchema.safeParse({ postingEnabled: false }).success).toBe(true);
  });
});

describe("revealDocSchema", () => {
  it("parses a waiting doc", () => {
    expect(
      revealDocSchema.safeParse({ status: "waiting", total: 0, items: [] }).success,
    ).toBe(true);
  });
});
