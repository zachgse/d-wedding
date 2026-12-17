import { initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { beforeEach, describe, expect, it } from "vitest";
import {
  lockWinnersTx,
  loadBlindPicks,
  reorderPicksTx,
  revealNextTx,
  togglePickTx,
  unlockWinnersTx,
} from "@/features/winner-picks/picks-tx";
import { removePhotoTx } from "@/features/drive/delete-deps-core";

process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
const db = getFirestore(initializeApp({ projectId: "demo-d-wedding" }, "winners-test"));

beforeEach(async () => {
  for (const col of ["photos", "users", "contest", "reveal", "settings"]) {
    const snap = await db.collection(col).get();
    await Promise.all(snap.docs.map((d) => db.recursiveDelete(d.ref)));
  }
  await db.doc("settings/event").set({ postingEnabled: true, signupEnabled: true });
  await db
    .doc("contest/picks")
    .set({ photoIds: [], locked: false, lockedAt: null, revealedCount: 0 });
  await db.doc("reveal/current").set({ status: "waiting", total: 0, items: [] });
  for (const n of ["a", "b", "c", "d"]) {
    await db.doc(`users/u${n}`).set({ name: `Owner ${n}`, photoCount: 1 });
    await db.doc(`photos/${n}`).set({
      uid: `u${n}`,
      authorName: `Old ${n}`,
      publicId: `pid-${n}`,
      url: `https://x/${n}.jpg`,
      width: 10,
      height: 5,
      likeCount: 4,
      createdAt: Timestamp.fromMillis(1_700_000_000_000),
    });
  }
});

describe("picks", () => {
  it("enforces the limit and toggles off", async () => {
    expect(await togglePickTx(db, "a", 2)).toMatchObject({
      ok: true,
      photoIds: ["a"],
      picked: true,
    });
    await togglePickTx(db, "b", 2);
    expect(await togglePickTx(db, "c", 2)).toEqual({ ok: false, reason: "limit" });
    expect(await togglePickTx(db, "a", 2)).toMatchObject({
      ok: true,
      photoIds: ["b"],
      picked: false,
    });
    expect(await togglePickTx(db, "zzz", 2)).toEqual({ ok: false, reason: "not-found" });
  });

  it("stays within the limit under parallel picks", async () => {
    const results = await Promise.all(
      ["a", "b", "c", "d"].map((id) => togglePickTx(db, id, 3)),
    );
    expect(results.filter((r) => r.ok)).toHaveLength(3);
    expect((await db.doc("contest/picks").get()).data()?.photoIds).toHaveLength(3);
  });

  it("reorders only the same set", async () => {
    await togglePickTx(db, "a", 5);
    await togglePickTx(db, "b", 5);
    expect(await reorderPicksTx(db, ["b", "a"])).toMatchObject({
      ok: true,
      photoIds: ["b", "a"],
    });
    expect(await reorderPicksTx(db, ["b", "c"])).toEqual({
      ok: false,
      reason: "mismatch",
    });
  });
});

describe("lock and unlock", () => {
  it("lock freezes picks, closes posting and primes reveal/current", async () => {
    expect(await lockWinnersTx(db)).toEqual({ ok: false, reason: "empty" });
    await togglePickTx(db, "a", 5);
    await togglePickTx(db, "b", 5);
    expect(await lockWinnersTx(db)).toMatchObject({ ok: true });
    expect((await db.doc("settings/event").get()).data()?.postingEnabled).toBe(false);
    expect((await db.doc("reveal/current").get()).data()).toMatchObject({
      status: "waiting",
      total: 2,
      items: [],
    });
    expect(await togglePickTx(db, "c", 5)).toEqual({ ok: false, reason: "locked" });
    expect(await reorderPicksTx(db, ["b", "a"])).toEqual({ ok: false, reason: "locked" });
    expect(await removePhotoTx(db, "a", { uid: "ua", admin: true })).toEqual({
      status: "picked",
    });
  });

  it("unlocks before the first reveal but not after", async () => {
    await togglePickTx(db, "a", 5);
    await togglePickTx(db, "b", 5);
    expect(await unlockWinnersTx(db)).toEqual({ ok: false, reason: "not-locked" });
    await lockWinnersTx(db);
    expect(await unlockWinnersTx(db)).toMatchObject({ ok: true });
    await lockWinnersTx(db);
    await revealNextTx(db, 2);
    expect(await unlockWinnersTx(db)).toEqual({ ok: false, reason: "revealed" });
  });
});

describe("revealNextTx", () => {
  async function lockThree() {
    for (const id of ["a", "b", "c"]) await togglePickTx(db, id, 5);
    await lockWinnersTx(db);
  }

  it("refuses before lock", async () => {
    await togglePickTx(db, "a", 5);
    expect(await revealNextTx(db, 1)).toEqual({ ok: false, reason: "not-locked" });
  });

  it("reveals last place first with the owner's current name, then finishes", async () => {
    await lockThree();
    expect(await revealNextTx(db, 3)).toEqual({ ok: true, rank: 3, done: false });
    let reveal = (await db.doc("reveal/current").get()).data();
    expect(reveal).toMatchObject({ status: "revealing", total: 3 });
    expect(reveal?.items).toEqual([
      {
        rank: 3,
        publicId: "pid-c",
        url: "https://x/c.jpg",
        width: 10,
        height: 5,
        name: "Owner c",
      },
    ]);
    await revealNextTx(db, 2);
    expect(await revealNextTx(db, 1)).toEqual({ ok: true, rank: 1, done: true });
    reveal = (await db.doc("reveal/current").get()).data();
    expect(reveal?.status).toBe("done");
    expect(reveal?.items.map((i: { rank: number }) => i.rank)).toEqual([3, 2, 1]);
    expect(await revealNextTx(db, 1)).toEqual({ ok: false, reason: "finished" });
    expect((await db.doc("contest/picks").get()).data()?.revealedCount).toBe(3);
  });

  it("reveals exactly one when pressed twice at once", async () => {
    await lockThree();
    const results = await Promise.all([revealNextTx(db, 3), revealNextTx(db, 3)]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect((await db.doc("reveal/current").get()).data()?.items).toHaveLength(1);
  });

  it("never exposes unrevealed winners in reveal/current", async () => {
    await lockThree();
    await revealNextTx(db, 3);
    const doc = JSON.stringify((await db.doc("reveal/current").get()).data());
    expect(doc).not.toMatch(/pid-a|pid-b|Owner a|Owner b/);
  });
});

describe("loadBlindPicks", () => {
  it("returns ordered blind photos", async () => {
    await togglePickTx(db, "b", 5);
    await togglePickTx(db, "a", 5);
    const picks = await loadBlindPicks(db);
    expect(picks.photos.map((p) => p.id)).toEqual(["b", "a"]);
    expect(JSON.stringify(picks)).not.toMatch(/uid|authorName|likeCount|Owner|Old/);
  });
});
