"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { adminLinks } from "./nav";

type Props = { onNavigate?: () => void };

export function AdminNav({ onNavigate }: Props) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {adminLinks.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-11 items-center rounded-md px-3 text-[15px] font-medium",
              active
                ? "bg-surface-muted text-ink"
                : "text-ink-muted hover:bg-surface-muted/60",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
