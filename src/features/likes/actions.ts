"use server";

import { getSession } from "@/lib/auth/session";
import { adminDb } from "@/lib/firebase/admin";
import { idSchema } from "@/lib/schemas";
import type { ActionResult } from "@/lib/types";
import { toggleLikeTx } from "./like-tx";

export async function toggleLike(
  photoId: string,
): Promise<ActionResult<{ liked: boolean }>> {
  const session = await getSession();
  if (!session || session.admin) return { ok: false, error: "Please log in again." };
  const id = idSchema.safeParse(photoId);
  if (!id.success) return { ok: false, error: "Invalid photo." };
  const result = await toggleLikeTx(adminDb, id.data, session.uid);
  if (result.status === "not-found")
    return { ok: false, error: "That photo was removed." };
  return { ok: true, data: { liked: result.liked } };
}
