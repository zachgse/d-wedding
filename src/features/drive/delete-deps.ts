import "server-only";
import type { Firestore } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { getPhotoStore } from "@/lib/photo-store";
import { removePhotoTx } from "./delete-deps-core";
import type { DeleteDeps } from "./delete-service";

async function deleteLikes(db: Firestore, photoId: string): Promise<void> {
  const col = db.collection(`photos/${photoId}/likes`);
  for (;;) {
    const snap = await col.limit(500).get();
    if (snap.empty) return;
    const batch = db.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}

export const deleteDeps: DeleteDeps = {
  removePhoto: (photoId, actor) => removePhotoTx(adminDb, photoId, actor),
  deleteLikes: (photoId) => deleteLikes(adminDb, photoId),
  destroyFile: (publicId) => getPhotoStore().destroy(publicId),
  log: (message, error) => console.error(message, error),
};
