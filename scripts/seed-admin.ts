import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "../src/lib/firebase/admin";
import { env } from "../src/lib/env";
import { parseEnv, seedEnvSchema } from "../src/lib/env.schema";
import { adminEmail, normalizeUsername } from "../src/lib/usernames";

async function ensureAdminUser(username: string, password: string) {
  const email = adminEmail(username, env.EVENT_ID);
  try {
    const user = await adminAuth.getUserByEmail(email);
    await adminAuth.updateUser(user.uid, { password, disabled: false });
    await adminAuth.setCustomUserClaims(user.uid, { admin: true });
    return { uid: user.uid, created: false };
  } catch (error) {
    if ((error as { code?: string }).code !== "auth/user-not-found") throw error;
    const user = await adminAuth.createUser({ email, password, displayName: "Admin" });
    await adminAuth.setCustomUserClaims(user.uid, { admin: true });
    return { uid: user.uid, created: true };
  }
}

async function createIfMissing(path: string, data: Record<string, unknown>) {
  const ref = adminDb.doc(path);
  return adminDb.runTransaction(async (tx) => {
    if ((await tx.get(ref)).exists) return false;
    tx.set(ref, data);
    return true;
  });
}

async function main() {
  const seed = parseEnv(seedEnvSchema, {
    ADMIN_USERNAME: process.env.ADMIN_USERNAME,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  });
  const admin = await ensureAdminUser(
    normalizeUsername(seed.ADMIN_USERNAME),
    seed.ADMIN_PASSWORD,
  );
  const now = FieldValue.serverTimestamp();
  const created = {
    settings: await createIfMissing("settings/event", {
      postingEnabled: true,
      signupEnabled: true,
      updatedAt: now,
    }),
    picks: await createIfMissing("contest/picks", {
      photoIds: [],
      locked: false,
      lockedAt: null,
      revealedCount: 0,
      updatedAt: now,
    }),
    reveal: await createIfMissing("reveal/current", {
      status: "waiting",
      total: 0,
      items: [],
      updatedAt: now,
    }),
  };
  console.log(
    `Admin ${admin.created ? "created" : "updated"} (${admin.uid}). New docs:`,
    created,
  );
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
