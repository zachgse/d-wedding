import type { Metadata } from "next";
import { DriveView } from "@/features/drive/DriveView";
import { requireGuest } from "@/lib/auth/session";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "My drive" };

export default async function DrivePage() {
  const guest = await requireGuest();
  return <DriveView uid={guest.uid} limit={env.PHOTO_LIMIT} />;
}
