"use client";

import { Heart } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { toggleLike } from "./actions";

type Props = { photoId: string; liked: boolean; count: number };

const THROTTLE_MS = 1000;

export function LikeButton({ photoId, liked, count }: Props) {
  const [tap, setTap] = useState<{ value: boolean; base: boolean; baseCount: number }>();
  const [popKey, setPopKey] = useState(0);
  const lastTap = useRef(0);

  const pending = tap && tap.base === liked ? tap.value : undefined;
  const shownLiked = pending ?? liked;
  const countSettled = tap !== undefined && tap.baseCount !== count;
  const delta = pending === undefined || countSettled ? 0 : pending ? 1 : -1;
  const shownCount = Math.max(0, count + delta);

  async function onClick() {
    const now = Date.now();
    if (now - lastTap.current < THROTTLE_MS) return;
    lastTap.current = now;
    const next = !shownLiked;
    setTap({ value: next, base: liked, baseCount: count });
    if (next) setPopKey((k) => k + 1);
    const result = await toggleLike(photoId);
    if (!result.ok) {
      setTap(undefined);
      toast.error(result.error);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={shownLiked}
      aria-label={shownLiked ? "Unlike this photo" : "Like this photo"}
      className="flex h-12 min-w-12 items-center gap-2 rounded-full px-3 text-sm font-medium"
    >
      <Heart
        key={popKey}
        aria-hidden
        className={cn(
          "size-6",
          shownLiked ? "fill-like text-like" : "text-ink",
          popKey > 0 && shownLiked && "animate-like-pop",
        )}
      />
      <span className="tabular-nums" aria-live="polite">
        {shownCount}
      </span>
    </button>
  );
}
