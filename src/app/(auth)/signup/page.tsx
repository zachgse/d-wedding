import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/features/auth/AuthShell";
import { SignUpForm } from "@/features/auth/SignUpForm";
import { getSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: PageProps<"/signup">) {
  const session = await getSession();
  if (session) redirect(session.admin ? "/admin" : "/feed");
  const { code } = await searchParams;
  return (
    <AuthShell
      title="Join the album"
      subtitle="Pick a username you will remember. There is no password reset."
    >
      <SignUpForm
        eventId={env.EVENT_ID}
        initialCode={typeof code === "string" ? code : ""}
      />
      <p className="text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-brand underline underline-offset-4">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
