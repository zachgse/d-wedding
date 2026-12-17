"use server";

import { getAdminSession } from "@/lib/auth/session";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { idSchema } from "@/lib/schemas";
import type { ActionResult, BlindPhoto } from "@/lib/types";
import { z } from "zod";
import { disableUser } from "@/features/admin-guests/moderation";
import {
  listAllBlindPhotos,
  listGalleryPageQuery,
  type GalleryPage,
} from "./gallery-query";

const cursorSchema = z.object({ s: z.number().int(), n: z.number().int() }).nullable();

export async function listGalleryPage(
  cursor: unknown,
): Promise<ActionResult<GalleryPage>> {
  if (!(await getAdminSession())) return { ok: false, error: "Not allowed." };
  const parsed = cursorSchema.safeParse(cursor ?? null);
  if (!parsed.success) return { ok: false, error: "Bad cursor." };
  return { ok: true, data: await listGalleryPageQuery(adminDb, parsed.data) };
}

export async function listAllPhotosForDownload(): Promise<ActionResult<BlindPhoto[]>> {
  if (!(await getAdminSession())) return { ok: false, error: "Not allowed." };
  return { ok: true, data: await listAllBlindPhotos(adminDb) };
}

export async function disablePhotoOwner(photoId: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return { ok: false, error: "Not allowed." };
  const id = idSchema.safeParse(photoId);
  if (!id.success) return { ok: false, error: "Invalid photo." };
  const photo = await adminDb.doc(`photos/${id.data}`).get();
  const uid = photo.data()?.uid as string | undefined;
  if (!uid) return { ok: false, error: "That photo is already gone." };
  await disableUser(adminAuth, adminDb, uid);
  return { ok: true };
}
