import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { getSession } from "@/lib/auth/session";
import { clientEnv } from "@/lib/env.client";
import { cn } from "@/lib/utils";

type Props = PageProps<"/">;

export default async function Home({ searchParams }: Props) {
  const session = await getSession();
  if (session) redirect(session.admin ? "/admin" : "/feed");
  const { code } = await searchParams;
  const codeParam =
    typeof code === "string" && code ? `?code=${encodeURIComponent(code)}` : "";

  return (
    <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col items-center justify-center gap-8 px-6 py-12 text-center">
      <div className="flex flex-col gap-2">
        <p className="text-sm tracking-[0.12em] text-ink-muted uppercase">
          The wedding of
        </p>
        <h1 className="font-heading text-[40px] leading-none md:text-[56px]">
          {clientEnv.NEXT_PUBLIC_COUPLE_NAMES}
        </h1>
        <p className="text-ink-muted">{clientEnv.NEXT_PUBLIC_EVENT_DATE}</p>
      </div>
      <p className="text-balance">
        Share your photos from the day and see everyone else&apos;s.
      </p>
      <div className="flex w-full flex-col gap-3">
        <Link
          href={`/signup${codeParam}`}
          className={cn(buttonVariants({ size: "lg" }), "h-12 text-base")}
        >
          Create an account
        </Link>
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-12 text-base",
          )}
        >
          Log in
        </Link>
      </div>
    </main>
  );
}
