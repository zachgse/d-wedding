import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import type { UserDoc } from "@/lib/types";

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

export type Session = { uid: string; admin: boolean };
export type GuestSession = { uid: string; name: string; username: string };

export async function getSession(): Promise<Session | null> {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  try {
    const decoded = await adminAuth.verifySessionCookie(cookie, true);
    return { uid: decoded.uid, admin: decoded.admin === true };
  } catch {
    return null;
  }
}

export async function requireGuest(): Promise<GuestSession> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.admin) redirect("/admin");
  const snap = await adminDb.doc(`users/${session.uid}`).get();
  const user = snap.data() as Pick<UserDoc, "name" | "username" | "disabled"> | undefined;
  if (!user || user.disabled) redirect("/login");
  return { uid: session.uid, name: user.name, username: user.username };
}

export async function requireAdmin(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!session.admin) redirect("/feed");
  return session;
}

export async function requireGuestApi(): Promise<GuestSession | null> {
  const session = await getSession();
  if (!session || session.admin) return null;
  const snap = await adminDb.doc(`users/${session.uid}`).get();
  const user = snap.data() as Pick<UserDoc, "name" | "username" | "disabled"> | undefined;
  if (!user || user.disabled) return null;
  return { uid: session.uid, name: user.name, username: user.username };
}

export async function getAdminSession(): Promise<Session | null> {
  const session = await getSession();
  return session?.admin ? session : null;
}
