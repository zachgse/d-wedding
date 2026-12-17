import type { Metadata } from "next";
import { FeedView } from "@/features/feed/FeedView";
import { requireGuest } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Feed" };

export default async function FeedPage() {
  const guest = await requireGuest();
  return <FeedView uid={guest.uid} />;
}
