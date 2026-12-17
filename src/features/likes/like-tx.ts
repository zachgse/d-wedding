import { FieldValue, type Firestore } from "firebase-admin/firestore";

export type LikeResult = { status: "ok"; liked: boolean } | { status: "not-found" };

export function toggleLikeTx(
  db: Firestore,
  photoId: string,
  uid: string,
): Promise<LikeResult> {
  return db.runTransaction(async (tx) => {
    const photoRef = db.doc(`photos/${photoId}`);
    const likeRef = db.doc(`photos/${photoId}/likes/${uid}`);
    const [photo, like] = await Promise.all([tx.get(photoRef), tx.get(likeRef)]);
    if (!photo.exists) return { status: "not-found" };
    if (like.exists) {
      tx.delete(likeRef);
      if (Number(photo.data()?.likeCount ?? 0) > 0)
        tx.update(photoRef, { likeCount: FieldValue.increment(-1) });
      return { status: "ok", liked: false };
    }
    tx.set(likeRef, { uid, createdAt: FieldValue.serverTimestamp() });
    tx.update(photoRef, { likeCount: FieldValue.increment(1) });
    return { status: "ok", liked: true };
  });
}
