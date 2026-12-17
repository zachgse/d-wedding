"use client";

import { Download } from "lucide-react";
import { useSyncExternalStore, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { listAllPhotosForDownload } from "@/features/admin-gallery/actions";
import { canSaveToDisk, saveZip } from "./zip-download";

const subscribe = () => () => undefined;

export function DownloadAll() {
  const supported = useSyncExternalStore(subscribe, canSaveToDisk, () => false);
  const [progress, setProgress] = useState<{ done: number; total: number }>();

  async function onClick() {
    const list = await listAllPhotosForDownload();
    if (!list.ok) return void toast.error(list.error);
    if (list.data.length === 0) return void toast("There are no photos to download yet.");
    setProgress({ done: 0, total: list.data.length });
    try {
      await saveZip(list.data, (done) => setProgress({ done, total: list.data.length }));
      toast.success("ZIP saved");
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        toast.error(error instanceof Error ? error.message : "Download failed");
    } finally {
      setProgress(undefined);
    }
  }

  return (
    <div className="hidden flex-col items-end gap-1 lg:flex">
      {supported ? (
        <Button
          variant="outline"
          className="h-11"
          disabled={progress !== undefined}
          onClick={onClick}
        >
          <Download aria-hidden />
          {progress ? `Zipping ${progress.done} / ${progress.total}` : "Download all"}
        </Button>
      ) : (
        <p className="text-sm text-ink-muted">
          Use desktop Chrome or Edge to download everything.
        </p>
      )}
      {progress ? (
        <div
          role="progressbar"
          aria-label="Download progress"
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={progress.done}
          className="h-1.5 w-48 overflow-hidden rounded-full bg-surface-muted"
        >
          <div
            className="h-full bg-brand"
            style={{ width: `${(progress.done / progress.total) * 100}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
