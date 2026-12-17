"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/feed", label: "Feed" },
  { href: "/drive", label: "My drive" },
];

export function GuestNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 mx-auto flex h-[calc(56px+env(safe-area-inset-bottom))] max-w-[560px] border-t bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      {links.map((link) => {
        const active = pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 items-center justify-center text-base font-medium",
              active ? "text-brand" : "text-ink-muted",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
