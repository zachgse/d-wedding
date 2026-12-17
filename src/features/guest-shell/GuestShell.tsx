import type { ReactNode } from "react";
import { EventSettingsProvider } from "@/features/event-settings/EventSettingsProvider";
import { LogoutButton } from "@/features/auth/LogoutButton";
import { clientEnv } from "@/lib/env.client";
import { GuestNav } from "./GuestNav";

type Props = { guestName: string; children: ReactNode };

export function GuestShell({ guestName, children }: Props) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col">
      <header className="flex h-14 items-center justify-between border-b px-4">
        <span className="font-heading text-2xl">
          {clientEnv.NEXT_PUBLIC_COUPLE_NAMES}
        </span>
        <div className="flex items-center gap-1">
          <span className="max-w-32 truncate text-sm text-ink-muted">{guestName}</span>
          <LogoutButton redirectTo="/" className="h-12 px-3 text-base" />
        </div>
      </header>
      <main className="flex flex-1 flex-col pb-[calc(56px+env(safe-area-inset-bottom))]">
        <EventSettingsProvider>{children}</EventSettingsProvider>
      </main>
      <GuestNav />
    </div>
  );
}
