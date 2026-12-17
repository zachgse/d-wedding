"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { signUp } from "./actions";
import { AuthError, signInWithSession } from "./auth-client";
import { AuthField } from "./AuthField";

type Props = { eventId: string; initialCode: string };

export function SignUpForm({ eventId, initialCode }: Props) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const input = {
      name: String(form.get("name") ?? ""),
      username: String(form.get("username") ?? ""),
      password: String(form.get("password") ?? ""),
      code: String(form.get("code") ?? ""),
    };
    setPending(true);
    setErrors({});
    setFormError(undefined);
    const result = await signUp(input);
    if (!result.ok) {
      setErrors(result.fieldErrors ?? {});
      setFormError(result.error);
      setPending(false);
      return;
    }
    try {
      await signInWithSession("guest", input.username, input.password, eventId);
      router.replace("/drive");
      router.refresh();
    } catch (err) {
      setFormError(
        err instanceof AuthError ? err.message : "Account created. Please log in.",
      );
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <AuthField
        label="Full name"
        name="name"
        autoComplete="name"
        error={errors.name}
        required
      />
      <AuthField
        label="Username"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        error={errors.username}
        required
      />
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
        required
      />
      <AuthField
        label="Event code"
        name="code"
        defaultValue={initialCode}
        error={errors.code}
        required
      />
      <p role="alert" className="min-h-5 text-sm text-destructive">
        {formError}
      </p>
      <Button type="submit" size="lg" className="h-12 text-base" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
