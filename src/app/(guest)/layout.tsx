import { GuestShell } from "@/features/guest-shell/GuestShell";
import { requireGuest } from "@/lib/auth/session";

export default async function GuestLayout({ children }: LayoutProps<"/">) {
  const guest = await requireGuest();
  return <GuestShell guestName={guest.name}>{children}</GuestShell>;
}
