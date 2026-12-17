"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { endSession } from "./auth-client";

type Props = { redirectTo: string; className?: string };

export function LogoutButton({ redirectTo, className }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    await endSession();
    router.replace(redirectTo);
    router.refresh();
  }

  return (
    <Button variant="ghost" className={className} onClick={onClick} disabled={pending}>
      Log out
    </Button>
  );
}
