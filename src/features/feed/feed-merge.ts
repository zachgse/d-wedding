import type { ClientPhoto } from "./types";

export function mergeFeed(
  live: readonly ClientPhoto[],
  older: ReadonlyMap<string, ClientPhoto>,
  held: ReadonlySet<string>,
): ClientPhoto[] {
  const liveIds = new Set(live.map((p) => p.id));
  const visibleLive = live.filter((p) => !held.has(p.id));
  const rest = [...older.values()].filter((p) => !liveIds.has(p.id));
  return [...visibleLive, ...rest].sort(
    (a, b) => b.createdAt.toMillis() - a.createdAt.toMillis(),
  );
}
