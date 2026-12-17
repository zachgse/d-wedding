"use client";

import { ordinal } from "@/lib/winners";
import { FullscreenButton } from "./FullscreenButton";
import { StageFinale } from "./StageFinale";
import { StageReveal } from "./StageReveal";
import { StageWaiting } from "./StageWaiting";
import { useReveal } from "./useReveal";

export function BigScreen() {
  const { reveal } = useReveal();
  const latest = reveal?.items[reveal.items.length - 1];
  const announcement = latest ? `${ordinal(latest.rank)} place: ${latest.name}` : "";

  return (
    <div data-theme="stage" className="min-h-dvh bg-background text-foreground">
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
      {reveal?.status === "done" ? (
        <StageFinale items={reveal.items} />
      ) : latest ? (
        <StageReveal item={latest} />
      ) : (
        <StageWaiting />
      )}
      <FullscreenButton />
    </div>
  );
}
