import { FieldValue, type Firestore } from "firebase-admin/firestore";
import { toBlindPhoto } from "@/lib/blind";
import type { BlindPhoto, PhotoDoc, RevealItem } from "@/lib/types";
import {
  canLock,
  canReorder,
  canUnlock,
  nextReveal,
  revealStatusAfter,
  togglePickIds,
  type PicksState,
} from "@/lib/winners";

const PICKS = "contest/picks";
const REVEAL = "reveal/current";

function readState(data: FirebaseFirestore.DocumentData | undefined): PicksState {
  return {
    photoIds: (data?.photoIds as string[] | undefined) ?? [],
    locked: data?.locked === true,
    revealedCount: Number(data?.revealedCount ?? 0),
  };
}

export type PicksFailure =
  "locked" | "limit" | "mismatch" | "empty" | "not-locked" | "revealed" | "not-found";

export type PicksResult =
  | { ok: true; photoIds: string[]; picked?: boolean }
  | { ok: false; reason: PicksFailure };

export function togglePickTx(
  db: Firestore,
  photoId: string,
  limit: number,
): Promise<PicksResult> {
  return db.runTransaction(async (tx) => {
    const [picks, photo] = await Promise.all([
      tx.get(db.doc(PICKS)),
      tx.get(db.doc(`photos/${photoId}`)),
    ]);
    const state = readState(picks.data());
    const result = togglePickIds(state, photoId, limit);
    if (!result.ok) return result;
    if (result.picked && !photo.exists) return { ok: false, reason: "not-found" };
    tx.set(
      db.doc(PICKS),
      { photoIds: result.photoIds, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
    return { ok: true, photoIds: result.photoIds, picked: result.picked };
  });
}

export function reorderPicksTx(db: Firestore, photoIds: string[]): Promise<PicksResult> {
  return db.runTransaction(async (tx) => {
    const state = readState((await tx.get(db.doc(PICKS))).data());
    const check = canReorder(state, photoIds);
    if (!check.ok) return check;
    tx.update(db.doc(PICKS), { photoIds, updatedAt: FieldValue.serverTimestamp() });
    return { ok: true, photoIds };
  });
}

export function lockWinnersTx(db: Firestore): Promise<PicksResult> {
  return db.runTransaction(async (tx) => {
    const state = readState((await tx.get(db.doc(PICKS))).data());
    if (state.locked) return { ok: false, reason: "locked" };
    if (!canLock(state)) return { ok: false, reason: "empty" };
    tx.update(db.doc(PICKS), {
      locked: true,
      lockedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.set(db.doc(REVEAL), {
      status: "waiting",
      total: state.photoIds.length,
      items: [],
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.set(
      db.doc("settings/event"),
      { postingEnabled: false, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
    return { ok: true, photoIds: state.photoIds };
  });
}

export function unlockWinnersTx(db: Firestore): Promise<PicksResult> {
  return db.runTransaction(async (tx) => {
    const state = readState((await tx.get(db.doc(PICKS))).data());
    if (!state.locked) return { ok: false, reason: "not-locked" };
    if (!canUnlock(state)) return { ok: false, reason: "revealed" };
    tx.update(db.doc(PICKS), {
      locked: false,
      lockedAt: null,
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.set(db.doc(REVEAL), {
      status: "waiting",
      total: 0,
      items: [],
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { ok: true, photoIds: state.photoIds };
  });
}

export type RevealResult =
  | { ok: true; rank: number; done: boolean }
  | { ok: false; reason: "not-locked" | "finished" | "stale" | "missing-photo" };

export function revealNextTx(db: Firestore, expectedRank: number): Promise<RevealResult> {
  return db.runTransaction(async (tx) => {
    const [picksSnap, revealSnap] = await Promise.all([
      tx.get(db.doc(PICKS)),
      tx.get(db.doc(REVEAL)),
    ]);
    const state = readState(picksSnap.data());
    if (!state.locked) return { ok: false, reason: "not-locked" };
    const step = nextReveal(state);
    if (!step) return { ok: false, reason: "finished" };
    if (step.rank !== expectedRank) return { ok: false, reason: "stale" };

    const photoSnap = await tx.get(db.doc(`photos/${step.photoId}`));
    const photo = photoSnap.data() as PhotoDoc | undefined;
    if (!photo) return { ok: false, reason: "missing-photo" };
    const owner = await tx.get(db.doc(`users/${photo.uid}`));
    const item: RevealItem = {
      rank: step.rank,
      publicId: photo.publicId,
      url: photo.url,
      width: photo.width,
      height: photo.height,
      name: (owner.data()?.name as string | undefined) ?? photo.authorName,
    };
    const revealedCount = state.revealedCount + 1;
    const done = revealStatusAfter(state.photoIds.length, revealedCount) === "done";
    const items = [
      ...((revealSnap.data()?.items as RevealItem[] | undefined) ?? []),
      item,
    ];
    tx.set(db.doc(REVEAL), {
      status: done ? "done" : "revealing",
      total: state.photoIds.length,
      items,
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.update(db.doc(PICKS), { revealedCount, updatedAt: FieldValue.serverTimestamp() });
    return { ok: true, rank: step.rank, done };
  });
}

export type BlindPicks = {
  photoIds: string[];
  photos: BlindPhoto[];
  locked: boolean;
  revealedCount: number;
};

export async function loadBlindPicks(db: Firestore): Promise<BlindPicks> {
  const state = readState((await db.doc(PICKS).get()).data());
  const snaps = state.photoIds.length
    ? await db.getAll(...state.photoIds.map((id) => db.doc(`photos/${id}`)))
    : [];
  const photos = snaps
    .filter((s) => s.exists)
    .map((s) => toBlindPhoto(s.id, s.data() as PhotoDoc));
  return { ...state, photos };
}
