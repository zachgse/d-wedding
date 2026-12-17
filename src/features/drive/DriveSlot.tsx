import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MyPhoto } from "./useMyPhotos";

type FilledProps = {
  photo: MyPhoto;
  thumb: string;
  canDelete: boolean;
  onDelete(photo: MyPhoto): void;
};

export function FilledSlot({ photo, thumb, canDelete, onDelete }: FilledProps) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-lg bg-surface-muted">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb} alt="Your photo" className="size-full object-cover" />
      <Button
        variant="secondary"
        size="icon"
        className="absolute right-2 bottom-2 size-12 rounded-full shadow-card"
        aria-label="Delete this photo"
        disabled={!canDelete}
        onClick={() => onDelete(photo)}
      >
        <Trash2 />
      </Button>
    </div>
  );
}

export function PendingSlot() {
  return (
    <div
      className="aspect-square animate-pulse rounded-lg bg-surface-muted"
      aria-hidden
    />
  );
}

type EmptyProps = { disabled: boolean; onPick(): void };

export function EmptySlot({ disabled, onPick }: EmptyProps) {
  return (
    <button
      type="button"
      onClick={onPick}
      disabled={disabled}
      className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed cursor-pointer text-ink-muted disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Plus className="size-6" aria-hidden />
      <span className="text-sm font-medium">Add photo</span>
    </button>
  );
}
