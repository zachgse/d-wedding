"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth/session";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { idSchema, setPasswordSchema } from "@/lib/schemas";
import type { ActionResult } from "@/lib/types";
import { disableUser, enableUser } from "./moderation";

export async function setGuestDisabled(
  uid: string,
  disabled: boolean,
): Promise<ActionResult> {
  if (!(await getAdminSession())) return { ok: false, error: "Not allowed." };
  const id = idSchema.safeParse(uid);
  if (!id.success) return { ok: false, error: "Invalid guest." };
  const user = await adminDb.doc(`users/${id.data}`).get();
  if (!user.exists) return { ok: false, error: "Guest not found." };
  if (disabled) await disableUser(adminAuth, adminDb, id.data);
  else await enableUser(adminAuth, adminDb, id.data);
  revalidatePath("/admin/guests");
  return { ok: true };
}

export async function setGuestPassword(input: unknown): Promise<ActionResult> {
  if (!(await getAdminSession())) return { ok: false, error: "Not allowed." };
  const parsed = setPasswordSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid password." };
  const user = await adminDb.doc(`users/${parsed.data.uid}`).get();
  if (!user.exists) return { ok: false, error: "Guest not found." };
  await adminAuth.updateUser(parsed.data.uid, { password: parsed.data.password });
  await adminAuth.revokeRefreshTokens(parsed.data.uid);
  return { ok: true };
}
