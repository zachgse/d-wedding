import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { env } from "@/lib/env";
import { adminDb } from "@/lib/firebase/admin";
import { getPhotoStore } from "@/lib/photo-store";
import type { UploadDeps } from "./photo-service";
import { releasePhotoSlot, reservePhotoSlot } from "./reserve";

export function createUploadDeps(authorName: string): UploadDeps {
  return {
    reserve: (uid) => reservePhotoSlot(adminDb, uid, env.PHOTO_LIMIT),
    release: (uid) => releasePhotoSlot(adminDb, uid),
    store: getPhotoStore(),
    commit: async (uid, stored) => {
      const ref = adminDb.collection("photos").doc();
      await ref.set({
        uid,
        authorName,
        publicId: stored.publicId,
        url: stored.url,
        width: stored.width,
        height: stored.height,
        bytes: stored.bytes,
        likeCount: 0,
        createdAt: FieldValue.serverTimestamp(),
      });
      return ref.id;
    },
  };
}
