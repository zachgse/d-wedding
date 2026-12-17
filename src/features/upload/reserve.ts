import { FieldValue, type Firestore } from "firebase-admin/firestore";
import { canReserve, type ReserveResult } from "@/lib/limits";

export function reservePhotoSlot(
  db: Firestore,
  uid: string,
  limit: number,
): Promise<ReserveResult> {
  return db.runTransaction(async (tx) => {
    const userRef = db.doc(`users/${uid}`);
    const [settings, user] = await Promise.all([
      tx.get(db.doc("settings/event")),
      tx.get(userRef),
    ]);
    const check = canReserve({
      postingEnabled: settings.data()?.postingEnabled === true,
      photoCount: Number(user.data()?.photoCount ?? 0),
      limit,
    });
    if (check.ok) tx.update(userRef, { photoCount: FieldValue.increment(1) });
    return check;
  });
}

export function releasePhotoSlot(db: Firestore, uid: string): Promise<void> {
  return db.runTransaction(async (tx) => {
    const userRef = db.doc(`users/${uid}`);
    const user = await tx.get(userRef);
    if (Number(user.data()?.photoCount ?? 0) > 0)
      tx.update(userRef, { photoCount: FieldValue.increment(-1) });
  });
}
