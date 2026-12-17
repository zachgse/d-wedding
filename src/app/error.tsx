"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-heading text-[28px] leading-tight">Something went wrong</h1>
      <p className="text-ink-muted">
        Please try again. If it keeps happening, reload the page.
      </p>
      <Button className="h-12 px-6 text-base" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
