"use server";

import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth/session";
import { adminDb } from "@/lib/firebase/admin";
import { settingsPatchSchema } from "@/lib/schemas";
import type { ActionResult } from "@/lib/types";

export async function updateEventSettings(patch: unknown): Promise<ActionResult> {
  if (!(await getAdminSession())) return { ok: false, error: "Not allowed." };
  const parsed = settingsPatchSchema.safeParse(patch);
  if (!parsed.success) return { ok: false, error: "Nothing to update." };
  await adminDb
    .doc("settings/event")
    .set({ ...parsed.data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  revalidatePath("/admin/settings");
  return { ok: true };
}
