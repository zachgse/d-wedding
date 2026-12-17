import type { Auth } from "firebase-admin/auth";
import type { Firestore } from "firebase-admin/firestore";

export async function disableUser(auth: Auth, db: Firestore, uid: string): Promise<void> {
  await auth.updateUser(uid, { disabled: true });
  await auth.revokeRefreshTokens(uid);
  await db.doc(`users/${uid}`).update({ disabled: true });
}

export async function enableUser(auth: Auth, db: Firestore, uid: string): Promise<void> {
  await auth.updateUser(uid, { disabled: false });
  await db.doc(`users/${uid}`).update({ disabled: false });
}
