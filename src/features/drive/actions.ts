"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { idSchema } from "@/lib/schemas";
import type { ActionResult } from "@/lib/types";
import { deleteDeps } from "./delete-deps";
import { deletePhotoCore } from "./delete-service";

export async function deletePhoto(photoId: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Please log in again." };
  const id = idSchema.safeParse(photoId);
  if (!id.success) return { ok: false, error: "Invalid photo." };
  const result = await deletePhotoCore(deleteDeps, session, id.data);
  if (result.ok) revalidatePath("/admin/gallery");
  return result;
}
