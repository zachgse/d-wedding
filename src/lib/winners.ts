export type PicksState = { photoIds: string[]; locked: boolean; revealedCount: number };

export type PickResult =
  | { ok: true; photoIds: string[]; picked: boolean }
  | { ok: false; reason: "locked" | "limit" };

export function togglePickIds(
  state: PicksState,
  photoId: string,
  limit: number,
): PickResult {
  if (state.locked) return { ok: false, reason: "locked" };
  if (state.photoIds.includes(photoId)) {
    return {
      ok: true,
      photoIds: state.photoIds.filter((id) => id !== photoId),
      picked: false,
    };
  }
  if (state.photoIds.length >= limit) return { ok: false, reason: "limit" };
  return { ok: true, photoIds: [...state.photoIds, photoId], picked: true };
}

export function canPick(state: PicksState, photoId: string, limit: number): boolean {
  return togglePickIds(state, photoId, limit).ok;
}

export function isSameSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length || new Set(b).size !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}

export type ReorderResult = { ok: true } | { ok: false; reason: "locked" | "mismatch" };

export function canReorder(state: PicksState, next: readonly string[]): ReorderResult {
  if (state.locked) return { ok: false, reason: "locked" };
  if (!isSameSet(state.photoIds, next)) return { ok: false, reason: "mismatch" };
  return { ok: true };
}

export function canUnlock(state: PicksState): boolean {
  return state.locked && state.revealedCount === 0;
}

export function canLock(state: PicksState): boolean {
  return !state.locked && state.photoIds.length > 0;
}

export type RevealStep = { rank: number; photoId: string };

export function revealOrder(photoIds: readonly string[]): RevealStep[] {
  return photoIds.map((photoId, i) => ({ rank: i + 1, photoId })).reverse();
}

export function nextReveal(state: PicksState): RevealStep | null {
  if (!state.locked || state.revealedCount >= state.photoIds.length) return null;
  const rank = state.photoIds.length - state.revealedCount;
  return { rank, photoId: state.photoIds[rank - 1] };
}

export function revealStatusAfter(
  total: number,
  revealedCount: number,
): "revealing" | "done" {
  return revealedCount >= total ? "done" : "revealing";
}

export function ordinal(rank: number): string {
  const mod100 = rank % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${rank}th`;
  const suffix = { 1: "st", 2: "nd", 3: "rd" }[rank % 10] ?? "th";
  return `${rank}${suffix}`;
}
