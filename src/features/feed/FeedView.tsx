"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { InfiniteScrollSentinel } from "@/components/shared/InfiniteScrollSentinel";
import { buttonVariants } from "@/components/ui/button";
import { useMyLikes } from "@/features/likes/useMyLikes";
import { cn } from "@/lib/utils";
import { FeedCard } from "./FeedCard";
import { NewPhotosPill } from "./NewPhotosPill";
import { useFeed } from "./useFeed";

function FeedSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy aria-label="Loading photos">
      {[0, 1].map((i) => (
        <div key={i} className="animate-pulse bg-surface p-3">
          <div className="mb-3 flex items-center gap-3">
            <div className="size-10 rounded-full bg-surface-muted" />
            <div className="h-4 w-32 rounded bg-surface-muted" />
          </div>
          <div className="aspect-[4/3] rounded bg-surface-muted" />
        </div>
      ))}
    </div>
  );
}

export function FeedView({ uid }: { uid: string }) {
  const feed = useFeed();
  const likes = useMyLikes(uid);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  function onPill() {
    feed.showHeld();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  if (feed.loading) return <FeedSkeleton />;

  if (feed.error && feed.photos.length === 0) {
    return (
      <EmptyState title="We couldn't load the photos">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={cn(buttonVariants({ variant: "outline" }), "h-12")}
        >
          Try again
        </button>
      </EmptyState>
    );
  }

  if (feed.photos.length === 0) {
    return (
      <EmptyState title="No photos yet. Be the first to share one.">
        <Link href="/drive" className={cn(buttonVariants(), "h-12 px-6 text-base")}>
          Go to my drive
        </Link>
      </EmptyState>
    );
  }

  return (
    <>
      <NewPhotosPill count={feed.heldCount} onClick={onPill} />
      <h1 className="sr-only">Feed</h1>
      <div className="flex flex-col gap-4 sm:p-4">
        {feed.photos.map((photo, index) => (
          <FeedCard
            key={photo.id}
            photo={photo}
            liked={likes.has(photo.id)}
            now={now}
            watch={!feed.liveIds.has(photo.id)}
            priority={index < 2}
            onWatchedChange={(p) => feed.updateOlder(photo.id, p)}
          />
        ))}
      </div>
      {feed.error ? (
        <p role="alert" className="py-3 text-center text-sm text-destructive">
          Something went wrong loading more photos.
        </p>
      ) : null}
      <InfiniteScrollSentinel
        onVisible={feed.loadMore}
        loading={feed.loadingMore}
        done={feed.exhausted}
      />
    </>
  );
}
