import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/features/auth/AuthShell";
import { LoginForm } from "@/features/auth/LoginForm";
import { getSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Admin login" };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect(session.admin ? "/admin" : "/feed");
  return (
    <AuthShell title="Admin" subtitle="For the couple and organisers.">
      <LoginForm scope="admin" eventId={env.EVENT_ID} redirectTo="/admin" />
    </AuthShell>
  );
}
