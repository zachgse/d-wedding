import type { ReactNode } from "react";

type Props = { title: string; children?: ReactNode };

export function EmptyState({ title, children }: Props) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
      <p className="font-heading text-[28px] leading-tight text-balance">{title}</p>
      {children}
    </div>
  );
}
