"use client";

import { Button } from "@/components/ui/button";
import { ordinal } from "@/lib/winners";

type Props = {
  total: number;
  revealedCount: number;
  pending: boolean;
  onReveal(rank: number): void;
};

export function RevealControl({ total, revealedCount, pending, onReveal }: Props) {
  const nextRank = total - revealedCount;
  const done = revealedCount >= total;
  return (
    <div className="sticky bottom-0 -mx-4 flex flex-col gap-2 border-t bg-background px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <p className="text-center text-sm text-ink-muted" aria-live="polite">
        {revealedCount} of {total} revealed
      </p>
      {done ? (
        <p className="text-center font-medium">Every winner has been revealed.</p>
      ) : (
        <Button
          size="lg"
          className="h-16 text-lg"
          disabled={pending}
          onClick={() => onReveal(nextRank)}
        >
          {pending ? "Revealing…" : `Reveal next: ${ordinal(nextRank)} place`}
        </Button>
      )}
    </div>
  );
}
