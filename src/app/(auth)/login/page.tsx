import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/features/auth/AuthShell";
import { LoginForm } from "@/features/auth/LoginForm";
import { getSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(session.admin ? "/admin" : "/feed");
  return (
    <AuthShell title="Welcome back" subtitle="Log in with your username and password.">
      <LoginForm scope="guest" eventId={env.EVENT_ID} redirectTo="/feed" />
      <p className="text-center text-sm text-ink-muted">
        New here?{" "}
        <Link href="/signup" className="text-brand underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
