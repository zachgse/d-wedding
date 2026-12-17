import type { Metadata } from "next";
import { PhotoTile } from "@/components/shared/PhotoTile";
import { RefreshButton } from "@/features/admin-dashboard/RefreshButton";
import { StatCard } from "@/features/admin-dashboard/StatCard";
import { getDashboardStats } from "@/features/admin-dashboard/stats";
import { UploadsChart } from "@/features/admin-dashboard/UploadsChart";
import { clientEnv } from "@/lib/env.client";
import { adminDb } from "@/lib/firebase/admin";
import { thumbUrl } from "@/lib/image-url";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats(adminDb);
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[28px]">Dashboard</h1>
        <RefreshButton />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Guests registered" value={stats.guests} />
        <StatCard label="Photos uploaded" value={stats.photos} />
        <StatCard label="Total likes" value={stats.likes} />
        <StatCard label="Guests with 0 photos" value={stats.guestsWithoutPhotos} />
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Most-liked photos</h2>
          {stats.topPhotos.length === 0 ? (
            <p className="text-sm text-ink-muted">No photos yet.</p>
          ) : (
            <ol className="grid grid-cols-5 gap-2">
              {stats.topPhotos.map((photo, i) => (
                <li key={photo.id}>
                  <PhotoTile
                    src={thumbUrl(
                      photo,
                      clientEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
                      300,
                    )}
                    alt={`Top photo ${i + 1}`}
                    width={photo.width}
                    height={photo.height}
                    className="rounded-md"
                  />
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Uploads per hour</h2>
          <UploadsChart data={stats.perHour} />
        </section>
      </div>
    </div>
  );
}
