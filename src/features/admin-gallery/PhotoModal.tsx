"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { deletePhoto } from "@/features/drive/actions";
import type { BlindPhoto } from "@/lib/types";
import { togglePick } from "@/features/winner-picks/actions";
import { canPick } from "@/lib/winners";
import { disablePhotoOwner } from "./actions";

export type PickState = { photoIds: string[]; locked: boolean; limit: number };

type Props = {
  photo: BlindPhoto | undefined;
  picks: PickState;
  onPicksChange(ids: string[]): void;
  onClose(): void;
  onDeleted(id: string): void;
};

type Pending = "delete" | "disable" | undefined;

export function PhotoModal({ photo, picks, onPicksChange, onClose, onDeleted }: Props) {
  const [confirm, setConfirm] = useState<Pending>();
  const [busy, setBusy] = useState(false);

  const picked = photo ? picks.photoIds.includes(photo.id) : false;
  const pickable = photo
    ? picked || canPick({ ...picks, revealedCount: 0 }, photo.id, picks.limit)
    : false;

  async function pick() {
    if (!photo) return;
    setBusy(true);
    const result = await togglePick(photo.id);
    setBusy(false);
    if (result.ok) onPicksChange(result.data.photoIds);
    else toast.error(result.error);
  }

  async function run() {
    if (!photo || !confirm) return;
    setBusy(true);
    if (confirm === "delete") {
      const result = await deletePhoto(photo.id);
      if (result.ok) {
        toast.success("Photo deleted");
        onDeleted(photo.id);
        onClose();
      } else toast.error(result.error);
    } else {
      const result = await disablePhotoOwner(photo.id);
      if (result.ok) toast.success("Owner disabled");
      else toast.error(result.error);
    }
    setBusy(false);
    setConfirm(undefined);
  }

  return (
    <>
      <Dialog open={photo !== undefined} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="flex max-h-[92dvh] w-full max-w-[min(95vw,960px)] flex-col gap-3 sm:max-w-[min(95vw,960px)]">
          <DialogTitle className="sr-only">Photo</DialogTitle>
          <DialogDescription className="sr-only">
            Review this photo and choose an action.
          </DialogDescription>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo.url}
              alt="Selected photo"
              className="max-h-[68dvh] min-h-0 w-full rounded-md object-contain"
            />
          ) : null}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <span
              className="mr-auto text-sm text-ink-muted tabular-nums"
              aria-live="polite"
            >
              {picks.photoIds.length} / {picks.limit} picked
            </span>
            <Button
              variant={picked ? "secondary" : "default"}
              className="h-11"
              disabled={busy || picks.locked || !pickable}
              onClick={pick}
            >
              {picked ? "Remove from winners" : "Pick as winner"}
            </Button>
            <Button
              variant="outline"
              className="h-11"
              onClick={() => setConfirm("disable")}
            >
              Disable this photo&apos;s owner
            </Button>
            <Button
              variant="destructive"
              className="h-11"
              onClick={() => setConfirm("delete")}
            >
              Delete photo
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirm !== undefined}
        onOpenChange={(open) => !open && !busy && setConfirm(undefined)}
        title={
          confirm === "delete" ? "Delete this photo?" : "Disable this photo's owner?"
        }
        description={
          confirm === "delete"
            ? "It is removed from every feed and can't be restored."
            : "They are signed out and can't log in again. Their photos stay until you delete them."
        }
        confirmLabel={confirm === "delete" ? "Delete" : "Disable"}
        destructive
        pending={busy}
        onConfirm={run}
      />
    </>
  );
}
