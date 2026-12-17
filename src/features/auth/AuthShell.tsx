import type { ReactNode } from "react";

type Props = { title: string; subtitle?: string; children: ReactNode };

export function AuthShell({ title, subtitle, children }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center gap-6 px-6 py-10">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] leading-tight">{title}</h1>
        {subtitle ? <p className="text-ink-muted">{subtitle}</p> : null}
      </header>
      {children}
    </main>
  );
}
