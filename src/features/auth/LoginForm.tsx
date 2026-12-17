"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { loginSchema } from "@/lib/schemas";
import { AuthField } from "./AuthField";
import { AuthError, signInWithSession, type Scope } from "./auth-client";

type Props = { scope: Scope; eventId: string; redirectTo: string };

export function LoginForm({ scope, eventId, redirectTo }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = loginSchema.safeParse({
      username: form.get("username"),
      password: form.get("password"),
    });
    if (!parsed.success && scope === "guest") {
      setError("Wrong username or password.");
      return;
    }
    setPending(true);
    setError(undefined);
    try {
      await signInWithSession(
        scope,
        String(form.get("username")),
        String(form.get("password")),
        eventId,
      );
      router.replace(redirectTo);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof AuthError
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <AuthField
        label="Username"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        required
      />
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <p role="alert" className="min-h-5 text-sm text-destructive">
        {error}
      </p>
      <Button type="submit" size="lg" className="h-12 text-base" disabled={pending}>
        {pending ? "Signing in…" : "Log in"}
      </Button>
    </form>
  );
}
