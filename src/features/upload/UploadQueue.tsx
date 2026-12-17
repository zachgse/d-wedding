import { Button } from "@/components/ui/button";
import type { QueueItem } from "./useUploadQueue";

type Props = {
  items: QueueItem[];
  onRetry(id: string): void;
  onDismiss(id: string): void;
};

const LABEL = {
  queued: "Waiting…",
  preparing: "Preparing…",
  uploading: "Uploading…",
  error: "",
} as const;

export function UploadQueue({ items, onRetry, onDismiss }: Props) {
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2" aria-label="Uploads in progress">
      {items.map((item) => {
        const percent = Math.round(item.progress * 100);
        return (
          <li
            key={item.id}
            className="flex items-center gap-3 rounded-lg border bg-surface p-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.previewUrl}
              alt=""
              className="size-12 rounded-md object-cover"
            />
            <div className="min-w-0 flex-1">
              {item.status === "error" ? (
                <p className="text-sm text-destructive">{item.error}</p>
              ) : (
                <>
                  <p className="text-sm text-ink-muted">{LABEL[item.status]}</p>
                  <div
                    role="progressbar"
                    aria-label={`Uploading ${item.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted"
                  >
                    <div
                      className="h-full bg-brand transition-[width] duration-200"
                      style={{ width: `${item.status === "uploading" ? percent : 5}%` }}
                    />
                  </div>
                </>
              )}
            </div>
            {item.status === "error" ? (
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  className="h-12"
                  onClick={() => onRetry(item.id)}
                >
                  Retry
                </Button>
                <Button
                  variant="ghost"
                  className="h-12"
                  onClick={() => onDismiss(item.id)}
                >
                  Dismiss
                </Button>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
