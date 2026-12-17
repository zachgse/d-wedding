import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { adminEmail, guestEmail } from "@/lib/usernames";

export type Scope = "guest" | "admin";

export class AuthError extends Error {}

function emailFor(scope: Scope, username: string, eventId: string): string {
  return scope === "admin"
    ? adminEmail(username, eventId)
    : guestEmail(username, eventId);
}

export async function signInWithSession(
  scope: Scope,
  username: string,
  password: string,
  eventId: string,
): Promise<void> {
  let idToken: string;
  try {
    const cred = await signInWithEmailAndPassword(
      auth,
      emailFor(scope, username, eventId),
      password,
    );
    idToken = await cred.user.getIdToken();
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "auth/user-disabled")
      throw new AuthError("This account has been disabled.");
    if (code === "auth/too-many-requests")
      throw new AuthError("Too many attempts. Wait a moment and try again.");
    throw new AuthError("Wrong username or password.");
  }
  const res = await fetch("/api/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idToken, scope }),
  });
  if (!res.ok) {
    await signOut(auth);
    throw new AuthError(
      res.status === 403
        ? "This account cannot sign in here."
        : "Could not start your session.",
    );
  }
}

export async function endSession(): Promise<void> {
  await fetch("/api/session", { method: "DELETE" });
  await signOut(auth);
}
