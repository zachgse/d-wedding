const HOUR = 3_600_000;

export type Bucket = { start: number; end: number };

export function hourBuckets(firstMs: number, nowMs: number, max = 24): Bucket[] {
  const lastStart = Math.floor(nowMs / HOUR) * HOUR;
  const firstStart = Math.floor(firstMs / HOUR) * HOUR;
  const startFrom = Math.max(firstStart, lastStart - (max - 1) * HOUR);
  const buckets: Bucket[] = [];
  for (let start = startFrom; start <= lastStart; start += HOUR)
    buckets.push({ start, end: start + HOUR });
  return buckets;
}
