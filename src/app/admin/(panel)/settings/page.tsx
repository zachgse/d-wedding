import type { Metadata } from "next";
import { SettingsForm } from "@/features/event-settings/SettingsForm";
import { adminDb } from "@/lib/firebase/admin";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const data = (await adminDb.doc("settings/event").get()).data();
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <h1 className="font-heading text-[28px]">Settings</h1>
      <SettingsForm
        postingEnabled={data?.postingEnabled === true}
        signupEnabled={data?.signupEnabled === true}
      />
    </div>
  );
}
