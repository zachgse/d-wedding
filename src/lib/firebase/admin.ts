import "server-only";
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { env } from "@/lib/env";

function createApp() {
  if (env.NEXT_PUBLIC_USE_EMULATORS) {
    process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
    process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9099";
    return initializeApp({ projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID });
  }
  const key = env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!key) throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY is missing");
  return initializeApp({
    credential: cert({
      projectId: key.project_id,
      clientEmail: key.client_email,
      privateKey: key.private_key.replace(/\\n/g, "\n"),
    }),
  });
}

const app = getApps().length ? getApp() : createApp();

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
