import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-d-wedding",
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "users/alice"), { name: "Alice", photoCount: 1 });
    await setDoc(doc(db, "users/bob"), { name: "Bob", photoCount: 0 });
    await setDoc(doc(db, "usernames/alice"), { uid: "alice" });
    await setDoc(doc(db, "photos/p1"), { uid: "alice", likeCount: 2 });
    await setDoc(doc(db, "photos/p1/likes/alice"), { uid: "alice" });
    await setDoc(doc(db, "photos/p1/likes/bob"), { uid: "bob" });
    await setDoc(doc(db, "settings/event"), { postingEnabled: true });
    await setDoc(doc(db, "contest/picks"), { photoIds: ["p1"] });
    await setDoc(doc(db, "reveal/current"), { status: "waiting", total: 0, items: [] });
  });
});

const guest = (uid: string) => env.authenticatedContext(uid).firestore();
const admin = () => env.authenticatedContext("admin1", { admin: true }).firestore();
const anon = () => env.unauthenticatedContext().firestore();

describe("writes", () => {
  it("denies every client write", async () => {
    const db = guest("alice");
    await assertFails(setDoc(doc(db, "users/alice"), { name: "Hacked" }));
    await assertFails(setDoc(doc(db, "photos/p2"), { uid: "alice" }));
    await assertFails(setDoc(doc(db, "photos/p1/likes/alice"), { uid: "alice" }));
    await assertFails(setDoc(doc(db, "settings/event"), { postingEnabled: false }));
    await assertFails(setDoc(doc(db, "reveal/current"), { status: "done" }));
    await assertFails(setDoc(doc(admin(), "settings/event"), { postingEnabled: false }));
    await assertFails(setDoc(doc(anon(), "photos/p3"), { uid: "x" }));
  });
});

describe("photos and settings", () => {
  it("lets signed-in users read photos and settings, not signed-out", async () => {
    await assertSucceeds(getDoc(doc(guest("bob"), "photos/p1")));
    await assertSucceeds(getDoc(doc(guest("bob"), "settings/event")));
    await assertFails(getDoc(doc(anon(), "photos/p1")));
    await assertFails(getDoc(doc(anon(), "settings/event")));
  });
});

describe("users", () => {
  it("lets a guest read only their own doc, and the admin read any", async () => {
    await assertSucceeds(getDoc(doc(guest("alice"), "users/alice")));
    await assertFails(getDoc(doc(guest("alice"), "users/bob")));
    await assertSucceeds(getDoc(doc(admin(), "users/bob")));
    await assertFails(getDoc(doc(anon(), "users/alice")));
  });
  it("hides the usernames collection", async () => {
    await assertFails(getDoc(doc(guest("alice"), "usernames/alice")));
    await assertFails(getDoc(doc(admin(), "usernames/alice")));
  });
});

describe("likes", () => {
  it("lets a guest read only their own like", async () => {
    await assertSucceeds(getDoc(doc(guest("alice"), "photos/p1/likes/alice")));
    await assertFails(getDoc(doc(guest("alice"), "photos/p1/likes/bob")));
  });
  it("allows the my-likes collection-group query only for own uid", async () => {
    const db = guest("alice");
    await assertSucceeds(
      getDocs(query(collectionGroup(db, "likes"), where("uid", "==", "alice"))),
    );
    await assertFails(
      getDocs(query(collectionGroup(db, "likes"), where("uid", "==", "bob"))),
    );
    await assertFails(getDocs(collectionGroup(db, "likes")));
  });
});

describe("contest and reveal", () => {
  it("makes contest/picks unreadable for everyone, admin included", async () => {
    await assertFails(getDoc(doc(admin(), "contest/picks")));
    await assertFails(getDoc(doc(guest("alice"), "contest/picks")));
    await assertFails(getDoc(doc(anon(), "contest/picks")));
  });
  it("makes reveal/current readable signed out", async () => {
    await assertSucceeds(getDoc(doc(anon(), "reveal/current")));
    await assertSucceeds(getDoc(doc(guest("alice"), "reveal/current")));
  });
  it("denies unknown paths", async () => {
    await assertFails(getDoc(doc(guest("alice"), "other/x")));
    await assertFails(getDoc(doc(anon(), "reveal/other")));
  });
});
