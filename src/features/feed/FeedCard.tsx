"use client";

import { InitialsAvatar } from "@/components/shared/InitialsAvatar";
import { PhotoTile } from "@/components/shared/PhotoTile";
import { LikeButton } from "@/features/likes/LikeButton";
import { clientEnv } from "@/lib/env.client";
import { thumbUrl } from "@/lib/image-url";
import { relativeTime } from "@/lib/time";
import type { ClientPhoto } from "./types";
import { useVisibleSubscription } from "./useVisibleSubscription";

type Props = {
  photo: ClientPhoto;
  liked: boolean;
  now: number;
  watch: boolean;
  priority: boolean;
  onWatchedChange(photo: ClientPhoto | null): void;
};

export function FeedCard({ photo, liked, now, watch, priority, onWatchedChange }: Props) {
  const ref = useVisibleSubscription(photo.id, watch, onWatchedChange);
  const src = thumbUrl(photo, clientEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, 1080);

  return (
    <article ref={ref} className="overflow-hidden bg-surface shadow-card sm:rounded-lg">
      <header className="flex items-center gap-3 p-3">
        <InitialsAvatar name={photo.authorName} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{photo.authorName}</p>
          <p className="text-[13px] text-ink-muted">
            {relativeTime(photo.createdAt.toMillis(), now)}
          </p>
        </div>
      </header>
      <PhotoTile
        src={src}
        alt={`Photo by ${photo.authorName}`}
        width={photo.width}
        height={photo.height}
        priority={priority}
      />
      <footer className="px-1 py-1">
        <LikeButton photoId={photo.id} liked={liked} count={photo.likeCount} />
      </footer>
    </article>
  );
}
