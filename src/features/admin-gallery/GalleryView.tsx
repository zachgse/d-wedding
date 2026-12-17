"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { InfiniteScrollSentinel } from "@/components/shared/InfiniteScrollSentinel";
import { MasonryGrid } from "@/components/shared/MasonryGrid";
import { PhotoTile } from "@/components/shared/PhotoTile";
import { clientEnv } from "@/lib/env.client";
import { thumbUrl } from "@/lib/image-url";
import type { BlindPhoto } from "@/lib/types";
import { listGalleryPage } from "./actions";
import type { GalleryCursor } from "./gallery-query";
import { PickBadge } from "@/components/shared/PickBadge";
import { PhotoModal, type PickState } from "./PhotoModal";

type Props = {
  initial: BlindPhoto[];
  initialCursor: GalleryCursor | null;
  initialPicks: PickState;
};

export function GalleryView({ initial, initialCursor, initialPicks }: Props) {
  const [picks, setPicks] = useState(initialPicks);
  const [photos, setPhotos] = useState(initial);
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();

  const loadMore = useCallback(async () => {
    if (loading || !cursor) return;
    setLoading(true);
    const result = await listGalleryPage(cursor);
    setLoading(false);
    if (!result.ok) return void toast.error(result.error);
    setPhotos((prev) => {
      const seen = new Set(prev.map((p) => p.id));
      return [...prev, ...result.data.photos.filter((p) => !seen.has(p.id))];
    });
    setCursor(result.data.nextCursor);
  }, [cursor, loading]);

  if (photos.length === 0)
    return <EmptyState title="No photos have been uploaded yet." />;

  return (
    <>
      <MasonryGrid
        items={photos}
        getKey={(p) => p.id}
        render={(photo) => (
          <button
            type="button"
            onClick={() => setSelectedId(photo.id)}
            className="relative block w-full overflow-hidden rounded-md text-left"
            aria-label="Open photo"
          >
            {picks.photoIds.includes(photo.id) ? (
              <PickBadge rank={picks.photoIds.indexOf(photo.id) + 1} />
            ) : null}
            <PhotoTile
              src={thumbUrl(photo, clientEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME)}
              alt="Uploaded photo"
              width={photo.width}
              height={photo.height}
            />
          </button>
        )}
      />
      <InfiniteScrollSentinel
        onVisible={loadMore}
        loading={loading}
        done={cursor === null}
        doneLabel="That's every photo"
      />
      <PhotoModal
        photo={photos.find((p) => p.id === selectedId)}
        picks={picks}
        onPicksChange={(photoIds) => setPicks((p) => ({ ...p, photoIds }))}
        onClose={() => setSelectedId(undefined)}
        onDeleted={(id) => setPhotos((prev) => prev.filter((p) => p.id !== id))}
      />
    </>
  );
}
