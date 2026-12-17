import { ordinal } from "@/lib/winners";

export function PickBadge({ rank }: { rank: number }) {
  return (
    <span className="absolute top-2 left-2 rounded bg-brand px-2 py-1 text-xs font-semibold text-brand-ink shadow-card">
      Winner {ordinal(rank)}
    </span>
  );
}
