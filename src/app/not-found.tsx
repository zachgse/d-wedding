import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-heading text-[28px] leading-tight">
        We couldn&apos;t find that page
      </h1>
      <Link href="/" className={cn(buttonVariants(), "h-12 px-6 text-base")}>
        Go home
      </Link>
    </main>
  );
}
