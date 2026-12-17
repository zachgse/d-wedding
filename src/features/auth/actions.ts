"use server";

import { FieldValue } from "firebase-admin/firestore";
import { env } from "@/lib/env";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import type { ActionResult } from "@/lib/types";
import { signUpGuest, type SignUpData, type SignUpDeps } from "./sign-up-core";

const deps: SignUpDeps = {
  eventId: env.EVENT_ID,
  eventCode: env.EVENT_CODE,
  isSignupEnabled: async () => {
    const snap = await adminDb.doc("settings/event").get();
    return snap.exists && snap.data()?.signupEnabled === true;
  },
  createAuthUser: async (email, password, name) => {
    const user = await adminAuth.createUser({ email, password, displayName: name });
    return user.uid;
  },
  deleteAuthUser: (uid) => adminAuth.deleteUser(uid),
  createProfile: (uid, profile) =>
    adminDb.runTransaction(async (tx) => {
      const nameRef = adminDb.doc(`usernames/${profile.usernameLower}`);
      if ((await tx.get(nameRef)).exists) return "taken" as const;
      tx.set(nameRef, { uid });
      tx.set(adminDb.doc(`users/${uid}`), {
        ...profile,
        photoCount: 0,
        disabled: false,
        createdAt: FieldValue.serverTimestamp(),
      });
      return "ok" as const;
    }),
};

export async function signUp(raw: unknown): Promise<ActionResult<SignUpData>> {
  return signUpGuest(deps, raw);
}
