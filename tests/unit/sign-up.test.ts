import { describe, expect, it, vi } from "vitest";
import { signUpGuest, type SignUpDeps } from "@/features/auth/sign-up-core";

const input = {
  name: "Juan Dela Cruz",
  username: "Juan_1",
  password: "secret1",
  code: "rose-42",
};

function makeDeps(overrides: Partial<SignUpDeps> = {}): SignUpDeps {
  return {
    eventId: "ev",
    eventCode: "rose-42",
    isSignupEnabled: vi.fn().mockResolvedValue(true),
    createAuthUser: vi.fn().mockResolvedValue("uid1"),
    deleteAuthUser: vi.fn().mockResolvedValue(undefined),
    createProfile: vi.fn().mockResolvedValue("ok"),
    ...overrides,
  };
}

describe("signUpGuest", () => {
  it("creates the account and returns the synthetic email", async () => {
    const deps = makeDeps();
    const res = await signUpGuest(deps, input);
    expect(res).toEqual({ ok: true, data: { email: "juan_1@guests.ev.local" } });
    expect(deps.createAuthUser).toHaveBeenCalledWith(
      "juan_1@guests.ev.local",
      "secret1",
      "Juan Dela Cruz",
    );
  });

  it("rejects a wrong event code before touching Auth", async () => {
    const deps = makeDeps();
    const res = await signUpGuest(deps, { ...input, code: "nope" });
    expect(res.ok).toBe(false);
    expect(deps.createAuthUser).not.toHaveBeenCalled();
  });

  it("rejects when sign-up is off", async () => {
    const deps = makeDeps({ isSignupEnabled: vi.fn().mockResolvedValue(false) });
    const res = await signUpGuest(deps, input);
    expect(res).toMatchObject({ ok: false, error: "Sign-up is closed right now." });
    expect(deps.createAuthUser).not.toHaveBeenCalled();
  });

  it("reports a taken username from Auth", async () => {
    const deps = makeDeps({
      createAuthUser: vi.fn().mockRejectedValue({ code: "auth/email-already-exists" }),
    });
    const res = await signUpGuest(deps, input);
    expect(res).toMatchObject({
      ok: false,
      fieldErrors: { username: expect.any(String) },
    });
  });

  it("rolls back the Auth user when the profile transaction says taken", async () => {
    const deps = makeDeps({ createProfile: vi.fn().mockResolvedValue("taken") });
    const res = await signUpGuest(deps, input);
    expect(res.ok).toBe(false);
    expect(deps.deleteAuthUser).toHaveBeenCalledWith("uid1");
  });

  it("rolls back the Auth user when the transaction throws", async () => {
    const deps = makeDeps({
      createProfile: vi.fn().mockRejectedValue(new Error("boom")),
    });
    const res = await signUpGuest(deps, input);
    expect(res.ok).toBe(false);
    expect(deps.deleteAuthUser).toHaveBeenCalledWith("uid1");
  });

  it("returns field errors for invalid input", async () => {
    const res = await signUpGuest(makeDeps(), { ...input, username: "a", password: "1" });
    expect(res).toMatchObject({
      ok: false,
      fieldErrors: { username: expect.any(String), password: expect.any(String) },
    });
  });
});
