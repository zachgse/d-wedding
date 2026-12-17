import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { beforeAll, describe, expect, it } from "vitest";
import { removePhotoTx } from "@/features/drive/delete-deps-core";
import { toggleLikeTx } from "@/features/likes/like-tx";
import { releasePhotoSlot, reservePhotoSlot } from "@/features/upload/reserve";

process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
const db = getFirestore(initializeApp({ projectId: "demo-d-wedding" }, "reserve-test"));

async function seed(posting = true) {
  await db.doc("settings/event").set({ postingEnabled: posting });
  await db.doc("users/u1").set({ photoCount: 0 });
  await db.doc("contest/picks").set({ photoIds: [] });
}

beforeAll(async () => {
  await seed();
});

describe("reservePhotoSlot", () => {
  it("gives exactly 5 of 6 parallel reserves with limit 5", async () => {
    await seed();
    const results = await Promise.all(
      Array.from({ length: 6 }, () => reservePhotoSlot(db, "u1", 5)),
    );
    expect(results.filter((r) => r.ok)).toHaveLength(5);
    expect((await db.doc("users/u1").get()).data()?.photoCount).toBe(5);
  });

  it("refuses when posting is off and releases without going negative", async () => {
    await seed(false);
    expect(await reservePhotoSlot(db, "u1", 5)).toEqual({ ok: false, reason: "closed" });
    await releasePhotoSlot(db, "u1");
    expect((await db.doc("users/u1").get()).data()?.photoCount).toBe(0);
  });
});

describe("removePhotoTx", () => {
  it("deletes the photo, frees the slot and refuses picked, foreign and closed", async () => {
    await seed();
    await db.doc("users/u1").update({ photoCount: 2 });
    await db.doc("photos/a").set({ uid: "u1", publicId: "pa" });
    await db.doc("photos/b").set({ uid: "u1", publicId: "pb" });
    expect(await removePhotoTx(db, "a", { uid: "u2", admin: false })).toEqual({
      status: "forbidden",
    });
    await db.doc("contest/picks").set({ photoIds: ["b"] });
    expect(await removePhotoTx(db, "b", { uid: "u1", admin: true })).toEqual({
      status: "picked",
    });
    await db.doc("settings/event").set({ postingEnabled: false });
    expect(await removePhotoTx(db, "a", { uid: "u1", admin: false })).toEqual({
      status: "closed",
    });
    await db.doc("settings/event").set({ postingEnabled: true });
    expect(await removePhotoTx(db, "a", { uid: "u1", admin: false })).toEqual({
      status: "ok",
      publicId: "pa",
    });
    expect((await db.doc("users/u1").get()).data()?.photoCount).toBe(1);
    expect(await removePhotoTx(db, "a", { uid: "u1", admin: false })).toEqual({
      status: "not-found",
    });
  });
});

describe("toggleLikeTx", () => {
  it("toggles on and off, ends at 0, never negative, and refuses missing photos", async () => {
    await db.doc("photos/lp").set({ uid: "u9", likeCount: 0 });
    expect(await toggleLikeTx(db, "lp", "u1")).toEqual({ status: "ok", liked: true });
    expect(await toggleLikeTx(db, "lp", "u2")).toEqual({ status: "ok", liked: true });
    expect((await db.doc("photos/lp").get()).data()?.likeCount).toBe(2);
    expect(await toggleLikeTx(db, "lp", "u1")).toEqual({ status: "ok", liked: false });
    expect(await toggleLikeTx(db, "lp", "u2")).toEqual({ status: "ok", liked: false });
    expect((await db.doc("photos/lp").get()).data()?.likeCount).toBe(0);
    expect((await db.doc("photos/lp/likes/u1").get()).exists).toBe(false);
    await db.doc("photos/lp").update({ likeCount: 0 });
    await db.doc("photos/lp/likes/u3").set({ uid: "u3" });
    await toggleLikeTx(db, "lp", "u3");
    expect((await db.doc("photos/lp").get()).data()?.likeCount).toBe(0);
    expect(await toggleLikeTx(db, "missing", "u1")).toEqual({ status: "not-found" });
  });

  it("keeps the count right under parallel likes from different users", async () => {
    await db.doc("photos/lq").set({ uid: "u9", likeCount: 0 });
    await Promise.all(
      Array.from({ length: 8 }, (_, i) => toggleLikeTx(db, "lq", `v${i}`)),
    );
    expect((await db.doc("photos/lq").get()).data()?.likeCount).toBe(8);
  });
});

describe("getDashboardStats and gallery", () => {
  it("matches a seeded dataset, blind and paged", async () => {
    const { getDashboardStats } = await import("@/features/admin-dashboard/stats");
    const { listGalleryPageQuery } =
      await import("@/features/admin-gallery/gallery-query");
    const { Timestamp } = await import("firebase-admin/firestore");
    for (const col of ["photos", "users"]) {
      const snap = await db.collection(col).get();
      await Promise.all(snap.docs.map((d) => db.recursiveDelete(d.ref)));
    }
    const now = Date.UTC(2027, 5, 14, 12, 30);
    await db.doc("users/a").set({ photoCount: 2 });
    await db.doc("users/b").set({ photoCount: 1 });
    await db.doc("users/c").set({ photoCount: 0 });
    const photos = [
      ["p1", "a", 3, now - 2 * 3_600_000],
      ["p2", "a", 0, now - 1 * 3_600_000],
      ["p3", "b", 5, now - 10 * 60_000],
    ] as const;
    for (const [id, uid, likeCount, ms] of photos) {
      await db.doc(`photos/${id}`).set({
        uid,
        authorName: "Secret",
        publicId: id,
        url: id,
        width: 1,
        height: 1,
        bytes: 1,
        likeCount,
        createdAt: Timestamp.fromMillis(ms),
      });
    }
    const stats = await getDashboardStats(db, now);
    expect(stats).toMatchObject({
      guests: 3,
      photos: 3,
      likes: 8,
      guestsWithoutPhotos: 1,
    });
    expect(stats.topPhotos.map((p) => p.id)).toEqual(["p3", "p1", "p2"]);
    expect(stats.perHour.reduce((n, h) => n + h.count, 0)).toBe(3);
    expect(stats.perHour).toHaveLength(3);
    expect(JSON.stringify(stats)).not.toMatch(/uid|authorName|likeCount|Secret/);

    const page1 = await listGalleryPageQuery(db, null, 2);
    expect(page1.photos.map((p) => p.id)).toEqual(["p3", "p2"]);
    const page2 = await listGalleryPageQuery(db, page1.nextCursor, 2);
    expect(page2.photos.map((p) => p.id)).toEqual(["p1"]);
    expect(page2.nextCursor).toBeNull();
    expect(JSON.stringify([page1, page2])).not.toMatch(/uid|authorName|likeCount|Secret/);
  });
});
