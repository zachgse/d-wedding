import { Timestamp, type Firestore } from "firebase-admin/firestore";
import { toBlindPhoto } from "@/lib/blind";
import type { BlindPhoto, PhotoDoc } from "@/lib/types";

export const GALLERY_PAGE = 30;

export type GalleryCursor = { s: number; n: number };
export type GalleryPage = { photos: BlindPhoto[]; nextCursor: GalleryCursor | null };

export async function listGalleryPageQuery(
  db: Firestore,
  cursor: GalleryCursor | null,
  size = GALLERY_PAGE,
): Promise<GalleryPage> {
  let q = db.collection("photos").orderBy("createdAt", "desc").limit(size);
  if (cursor) q = q.startAfter(new Timestamp(cursor.s, cursor.n));
  const snap = await q.get();
  const photos = snap.docs.map((d) => toBlindPhoto(d.id, d.data() as PhotoDoc));
  const last = snap.docs[snap.docs.length - 1]?.get("createdAt") as Timestamp | undefined;
  const nextCursor =
    snap.docs.length === size && last ? { s: last.seconds, n: last.nanoseconds } : null;
  return { photos, nextCursor };
}

export async function listAllBlindPhotos(db: Firestore): Promise<BlindPhoto[]> {
  const all: BlindPhoto[] = [];
  let cursor: GalleryCursor | null = null;
  do {
    const page: GalleryPage = await listGalleryPageQuery(db, cursor, 200);
    all.push(...page.photos);
    cursor = page.nextCursor;
  } while (cursor);
  return all;
}
