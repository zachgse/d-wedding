import type { Metadata } from "next";
import { GuestsTable, type GuestRow } from "@/features/admin-guests/GuestsTable";
import { adminDb } from "@/lib/firebase/admin";

export const metadata: Metadata = { title: "Guests" };

export default async function GuestsPage() {
  const snap = await adminDb.collection("users").orderBy("name").get();
  const guests: GuestRow[] = snap.docs.map((d) => {
    const u = d.data();
    return {
      uid: d.id,
      name: u.name,
      username: u.username,
      photoCount: Number(u.photoCount ?? 0),
      disabled: u.disabled === true,
    };
  });
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <h1 className="font-heading text-[28px]">Guests</h1>
      <GuestsTable guests={guests} />
    </div>
  );
}
