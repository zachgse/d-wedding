import { signUpSchema } from "@/lib/schemas";
import type { ActionResult } from "@/lib/types";
import { guestEmail } from "@/lib/usernames";

export type SignUpDeps = {
  eventId: string;
  eventCode: string;
  isSignupEnabled(): Promise<boolean>;
  createAuthUser(email: string, password: string, name: string): Promise<string>;
  deleteAuthUser(uid: string): Promise<void>;
  createProfile(
    uid: string,
    profile: { name: string; username: string; usernameLower: string },
  ): Promise<"ok" | "taken">;
};

export type SignUpData = { email: string };

const TAKEN = "That username is taken. Try another one.";

function isEmailExists(error: unknown): boolean {
  return (error as { code?: string })?.code === "auth/email-already-exists";
}

export async function signUpGuest(
  deps: SignUpDeps,
  raw: unknown,
): Promise<ActionResult<SignUpData>> {
  const parsed = signUpSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const { name, username, password, code } = parsed.data;

  if (code !== deps.eventCode) {
    return {
      ok: false,
      error: "That event code is not right.",
      fieldErrors: { code: "Wrong event code" },
    };
  }
  if (!(await deps.isSignupEnabled())) {
    return { ok: false, error: "Sign-up is closed right now." };
  }

  const email = guestEmail(username, deps.eventId);
  let uid: string;
  try {
    uid = await deps.createAuthUser(email, password, name);
  } catch (error) {
    if (isEmailExists(error))
      return { ok: false, error: TAKEN, fieldErrors: { username: TAKEN } };
    return { ok: false, error: "Could not create your account. Please try again." };
  }

  try {
    const result = await deps.createProfile(uid, {
      name,
      username,
      usernameLower: username,
    });
    if (result === "taken") {
      await deps.deleteAuthUser(uid);
      return { ok: false, error: TAKEN, fieldErrors: { username: TAKEN } };
    }
  } catch {
    await deps.deleteAuthUser(uid).catch(() => undefined);
    return { ok: false, error: "Could not create your account. Please try again." };
  }

  return { ok: true, data: { email } };
}
