import type { Metadata } from "next";
import { DownloadAll } from "@/features/download-all/DownloadAll";
import { GalleryView } from "@/features/admin-gallery/GalleryView";
import { listGalleryPageQuery } from "@/features/admin-gallery/gallery-query";
import { env } from "@/lib/env";
import { adminDb } from "@/lib/firebase/admin";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryPage() {
  const [page, picks] = await Promise.all([
    listGalleryPageQuery(adminDb, null),
    adminDb.doc("contest/picks").get(),
  ]);
  const pickData = picks.data();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-[28px]">Gallery</h1>
        <DownloadAll />
      </div>
      <GalleryView
        initial={page.photos}
        initialCursor={page.nextCursor}
        initialPicks={{
          photoIds: pickData?.photoIds ?? [],
          locked: pickData?.locked === true,
          limit: env.WINNER_LIMIT,
        }}
      />
    </div>
  );
}
