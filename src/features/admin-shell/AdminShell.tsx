import type { ReactNode } from "react";
import { LogoutButton } from "@/features/auth/LogoutButton";
import { clientEnv } from "@/lib/env.client";
import { AdminNav } from "./AdminNav";
import { MobileMenu } from "./MobileMenu";

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r bg-surface p-4 lg:flex">
        <div>
          <p className="font-heading text-2xl">Admin</p>
          <p className="text-sm text-ink-muted">{clientEnv.NEXT_PUBLIC_COUPLE_NAMES}</p>
        </div>
        <AdminNav />
        <LogoutButton redirectTo="/admin/login" className="mt-auto h-11 justify-start" />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex h-14 items-center gap-2 border-b bg-surface px-2 lg:hidden">
          <MobileMenu />
          <span className="font-heading text-2xl">Admin</span>
        </header>
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
