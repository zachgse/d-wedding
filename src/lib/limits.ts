export function remainingSlots(limit: number, photoCount: number): number {
  return Math.max(0, limit - photoCount);
}

export type ReserveCheck = { postingEnabled: boolean; photoCount: number; limit: number };
export type ReserveResult = { ok: true } | { ok: false; reason: "closed" | "limit" };

export function canReserve({
  postingEnabled,
  photoCount,
  limit,
}: ReserveCheck): ReserveResult {
  if (!postingEnabled) return { ok: false, reason: "closed" };
  if (photoCount >= limit) return { ok: false, reason: "limit" };
  return { ok: true };
}
