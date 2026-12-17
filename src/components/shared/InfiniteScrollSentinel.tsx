"use client";

import { useEffect, useRef } from "react";

type Props = { onVisible(): void; loading: boolean; done: boolean; doneLabel?: string };

export function InfiniteScrollSentinel({
  onVisible,
  loading,
  done,
  doneLabel = "You're all caught up",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const callback = useRef(onVisible);

  useEffect(() => {
    callback.current = onVisible;
  }, [onVisible]);

  useEffect(() => {
    const node = ref.current;
    if (!node || done) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) callback.current();
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [done, loading]);

  return (
    <div ref={ref} className="py-6 text-center text-sm text-ink-muted">
      {done ? doneLabel : loading ? "Loading…" : null}
    </div>
  );
}
