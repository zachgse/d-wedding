"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { prepareImage, type PreparedImage } from "./image-prep";
import { uploadPhotoRequest } from "./upload-client";

export type QueueStatus = "queued" | "preparing" | "uploading" | "error";

export type QueueItem = {
  id: string;
  name: string;
  previewUrl: string;
  status: QueueStatus;
  progress: number;
  error?: string;
};

const CONCURRENCY = 3;

export function useUploadQueue() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const files = useRef(new Map<string, File>());
  const prepared = useRef(new Map<string, PreparedImage>());
  const running = useRef(0);
  const pending = useRef<string[]>([]);
  const pumpRef = useRef<() => void>(() => undefined);

  const patch = useCallback((id: string, change: Partial<QueueItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...change } : item)),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => {
      const gone = prev.find((i) => i.id === id);
      if (gone) URL.revokeObjectURL(gone.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
    files.current.delete(id);
    prepared.current.delete(id);
  }, []);

  const pump = useCallback(() => {
    while (running.current < CONCURRENCY && pending.current.length > 0) {
      const id = pending.current.shift() as string;
      const file = files.current.get(id);
      if (!file) continue;
      running.current += 1;
      void (async () => {
        try {
          let image = prepared.current.get(id);
          if (!image) {
            patch(id, { status: "preparing", error: undefined });
            image = await prepareImage(file);
            prepared.current.set(id, image);
          }
          patch(id, { status: "uploading", progress: 0 });
          await uploadPhotoRequest(image, (progress) => patch(id, { progress }));
          remove(id);
        } catch (error) {
          patch(id, {
            status: "error",
            error:
              error instanceof Error && error.message
                ? error.message
                : "Could not process this photo.",
          });
        } finally {
          running.current -= 1;
          pumpRef.current();
        }
      })();
    }
  }, [patch, remove]);

  useEffect(() => {
    pumpRef.current = pump;
  }, [pump]);

  const add = useCallback(
    (selected: File[]) => {
      const created = selected.map<QueueItem>((file) => {
        const id = crypto.randomUUID();
        files.current.set(id, file);
        pending.current.push(id);
        return {
          id,
          name: file.name,
          previewUrl: URL.createObjectURL(file),
          status: "queued",
          progress: 0,
        };
      });
      setItems((prev) => [...prev, ...created]);
      pump();
    },
    [pump],
  );

  const retry = useCallback(
    (id: string) => {
      patch(id, { status: "queued", error: undefined, progress: 0 });
      pending.current.push(id);
      pump();
    },
    [patch, pump],
  );

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(
    () => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.previewUrl)),
    [],
  );

  const active = items.filter((i) => i.status !== "error").length;
  return { items, active, add, retry, dismiss: remove };
}
