"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { ClosedBanner } from "@/components/shared/ClosedBanner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { useEventSettings } from "@/features/event-settings/EventSettingsProvider";
import { UploadQueue } from "@/features/upload/UploadQueue";
import { useUploadQueue } from "@/features/upload/useUploadQueue";
import { clientEnv } from "@/lib/env.client";
import { thumbUrl } from "@/lib/image-url";
import { remainingSlots } from "@/lib/limits";
import { deletePhoto } from "./actions";
import { EmptySlot, FilledSlot, PendingSlot } from "./DriveSlot";
import { useMyPhotos, type MyPhoto } from "./useMyPhotos";

type Props = { uid: string; limit: number };

export function DriveView({ uid, limit }: Props) {
  const { photos, error } = useMyPhotos(uid);
  const settings = useEventSettings();
  const queue = useUploadQueue();
  const input = useRef<HTMLInputElement>(null);
  const [toDelete, setToDelete] = useState<MyPhoto>();
  const [deleting, setDeleting] = useState(false);

  const canPost = settings.loaded && settings.postingEnabled;
  const used = (photos?.length ?? 0) + queue.active;
  const slotsLeft = remainingSlots(limit, used);
  const emptySlots = Math.max(0, limit - used);

  function onFiles(list: FileList | null) {
    const selected = Array.from(list ?? []);
    if (input.current) input.current.value = "";
    if (selected.length === 0) return;
    if (selected.length > slotsLeft)
      toast(
        `You have ${slotsLeft} ${slotsLeft === 1 ? "slot" : "slots"} left, so only the first ${slotsLeft} will upload.`,
      );
    queue.add(selected.slice(0, slotsLeft));
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const result = await deletePhoto(toDelete.id);
    setDeleting(false);
    setToDelete(undefined);
    if (!result.ok) toast.error(result.error);
  }

  return (
    <>
      {settings.loaded && !settings.postingEnabled ? <ClosedBanner /> : null}
      <div className="flex flex-col gap-4 p-4">
        <header className="flex flex-col gap-1">
          <h1 className="font-heading text-[28px] leading-tight">My drive</h1>
          <p className="text-ink-muted" aria-live="polite">
            {slotsLeft} of {limit} {slotsLeft === 1 ? "slot" : "slots"} left
          </p>
        </header>

        <UploadQueue
          items={queue.items}
          onRetry={queue.retry}
          onDismiss={queue.dismiss}
        />

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            Could not load your photos. Try reloading the page.
          </p>
        ) : null}

        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => onFiles(e.target.files)}
        />

        <div className="grid grid-cols-2 gap-3">
          {photos?.map((photo) => (
            <FilledSlot
              key={photo.id}
              photo={photo}
              thumb={thumbUrl(photo, clientEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME)}
              canDelete={canPost}
              onDelete={setToDelete}
            />
          ))}
          {Array.from({ length: queue.active }, (_, i) => (
            <PendingSlot key={`pending-${i}`} />
          ))}
          {photos
            ? Array.from({ length: emptySlots }, (_, i) => (
                <EmptySlot
                  key={`empty-${i}`}
                  disabled={!canPost}
                  onPick={() => input.current?.click()}
                />
              ))
            : null}
        </div>
      </div>

      <ConfirmDialog
        open={toDelete !== undefined}
        onOpenChange={(open) => !open && !deleting && setToDelete(undefined)}
        title="Delete this photo?"
        description="It will disappear from the feed and free up a slot. This can't be undone."
        confirmLabel="Delete"
        destructive
        pending={deleting}
        onConfirm={confirmDelete}
      />
    </>
  );
}
