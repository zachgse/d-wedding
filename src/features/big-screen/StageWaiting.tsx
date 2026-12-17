import { clientEnv } from "@/lib/env.client";

export function StageWaiting() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 px-8 text-center">
      <h1 className="font-heading text-[clamp(40px,5vw,88px)] leading-tight">
        {clientEnv.NEXT_PUBLIC_COUPLE_NAMES}
      </h1>
      <p className="flex items-center gap-3 text-[clamp(18px,2vw,32px)] text-ink-muted">
        <span aria-hidden className="size-3 animate-pulse rounded-full bg-brand" />
        Waiting for the reveal…
      </p>
    </div>
  );
}
