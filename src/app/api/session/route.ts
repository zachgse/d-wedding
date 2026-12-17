import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_MS } from "@/lib/auth/session";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { sessionRequestSchema } from "@/lib/schemas";
import { z } from "zod";

const bodySchema = sessionRequestSchema.extend({ scope: z.enum(["guest", "admin"]) });

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function POST(req: Request) {
  const body = bodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  try {
    const decoded = await adminAuth.verifyIdToken(body.data.idToken, true);
    const isAdmin = decoded.admin === true;
    if (body.data.scope === "admin" && !isAdmin) {
      return NextResponse.json({ error: "Not an admin account" }, { status: 403 });
    }
    if (body.data.scope === "guest") {
      if (isAdmin)
        return NextResponse.json({ error: "Use the admin login" }, { status: 403 });
      const user = await adminDb.doc(`users/${decoded.uid}`).get();
      if (!user.exists || user.data()?.disabled === true) {
        return NextResponse.json({ error: "Account disabled" }, { status: 403 });
      }
    }
    const cookie = await adminAuth.createSessionCookie(body.data.idToken, {
      expiresIn: SESSION_MAX_AGE_MS,
    });
    const res = NextResponse.json({ ok: true, admin: isAdmin });
    res.cookies.set(SESSION_COOKIE, cookie, {
      ...cookieBase,
      maxAge: SESSION_MAX_AGE_MS / 1000,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...cookieBase, maxAge: 0 });
  return res;
}
