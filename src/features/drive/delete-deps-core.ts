import { FieldValue, type Firestore } from "firebase-admin/firestore";
import type { RemoveResult } from "./delete-service";

export function removePhotoTx(
  db: Firestore,
  photoId: string,
  actor: { uid: string; admin: boolean },
): Promise<RemoveResult> {
  return db.runTransaction(async (tx) => {
    const photoRef = db.doc(`photos/${photoId}`);
    const [photo, settings, picks] = await Promise.all([
      tx.get(photoRef),
      tx.get(db.doc("settings/event")),
      tx.get(db.doc("contest/picks")),
    ]);
    const data = photo.data();
    if (!data) return { status: "not-found" };
    if (!actor.admin && data.uid !== actor.uid) return { status: "forbidden" };
    if (!actor.admin && settings.data()?.postingEnabled !== true)
      return { status: "closed" };
    if (((picks.data()?.photoIds as string[] | undefined) ?? []).includes(photoId))
      return { status: "picked" };
    const ownerRef = db.doc(`users/${data.uid}`);
    const owner = await tx.get(ownerRef);
    tx.delete(photoRef);
    if (Number(owner.data()?.photoCount ?? 0) > 0)
      tx.update(ownerRef, { photoCount: FieldValue.increment(-1) });
    return { status: "ok", publicId: data.publicId as string };
  });
}
