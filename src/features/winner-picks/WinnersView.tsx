"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { revealNext as revealNextAction } from "@/features/winner-picks/actions";
import { RevealControl } from "@/features/winner-reveal/RevealControl";
import type { BlindPhoto } from "@/lib/types";
import { canUnlock } from "@/lib/winners";
import { lockWinners, reorderPicks, togglePick, unlockWinners } from "./actions";
import { RankedPickList } from "./RankedPickList";

type Props = {
  photos: BlindPhoto[];
  locked: boolean;
  revealedCount: number;
  limit: number;
};

export function WinnersView(initial: Props) {
  const [photos, setPhotos] = useState(initial.photos);
  const [locked, setLocked] = useState(initial.locked);
  const [revealedCount, setRevealedCount] = useState(initial.revealedCount);
  const [busy, setBusy] = useState(false);
  const [confirmLock, setConfirmLock] = useState(false);

  const order = (ids: string[], list: BlindPhoto[]) =>
    ids.map((id) => list.find((p) => p.id === id)).filter((p): p is BlindPhoto => !!p);

  async function reorder(ids: string[]) {
    const previous = photos;
    setPhotos(order(ids, photos));
    const result = await reorderPicks(ids);
    if (!result.ok) {
      setPhotos(previous);
      toast.error(result.error);
    }
  }

  async function remove(id: string) {
    const result = await togglePick(id);
    if (!result.ok) return void toast.error(result.error);
    setPhotos((prev) => order(result.data.photoIds, prev));
  }

  async function lock() {
    setBusy(true);
    const result = await lockWinners();
    setBusy(false);
    setConfirmLock(false);
    if (!result.ok) return void toast.error(result.error);
    setLocked(true);
    toast.success("Winners locked. Uploads are now closed.");
  }

  async function unlock() {
    setBusy(true);
    const result = await unlockWinners();
    setBusy(false);
    if (!result.ok) return void toast.error(result.error);
    setLocked(false);
  }

  async function reveal(rank: number) {
    setBusy(true);
    const result = await revealNextAction(rank);
    setBusy(false);
    if (!result.ok) return void toast.error(result.error);
    setRevealedCount(photos.length - result.data.rank + 1);
  }

  const state = { photoIds: photos.map((p) => p.id), locked, revealedCount };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-heading text-[28px]">Winners</h1>
        <p className="text-sm font-medium tabular-nums" aria-live="polite">
          {photos.length} / {initial.limit} picked
        </p>
      </div>

      {photos.length === 0 ? (
        <EmptyState title="No winners picked yet. Open a photo in the gallery to pick it." />
      ) : (
        <RankedPickList
          photos={photos}
          readOnly={locked}
          onReorder={reorder}
          onRemove={remove}
        />
      )}

      {locked ? (
        <>
          {canUnlock(state) ? (
            <Button variant="outline" className="h-12" disabled={busy} onClick={unlock}>
              Unlock winners
            </Button>
          ) : null}
          <RevealControl
            total={photos.length}
            revealedCount={revealedCount}
            pending={busy}
            onReveal={reveal}
          />
        </>
      ) : (
        <Button
          size="lg"
          className="h-14"
          disabled={busy || photos.length === 0}
          onClick={() => setConfirmLock(true)}
        >
          Lock winners
        </Button>
      )}

      <ConfirmDialog
        open={confirmLock}
        onOpenChange={setConfirmLock}
        title="Lock the winners?"
        description="This also closes uploads. You can unlock until the first reveal."
        confirmLabel="Lock winners"
        pending={busy}
        onConfirm={lock}
      />
    </div>
  );
}
