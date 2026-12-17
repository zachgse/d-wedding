import { AggregateField, Timestamp, type Firestore } from "firebase-admin/firestore";
import { toBlindPhoto } from "@/lib/blind";
import type { BlindPhoto, PhotoDoc } from "@/lib/types";
import { hourBuckets } from "./hour-buckets";

export type DashboardStats = {
  guests: number;
  photos: number;
  likes: number;
  guestsWithoutPhotos: number;
  topPhotos: BlindPhoto[];
  perHour: { start: number; count: number }[];
};

export async function getDashboardStats(
  db: Firestore,
  nowMs = Date.now(),
): Promise<DashboardStats> {
  const photos = db.collection("photos");
  const users = db.collection("users");
  const [guests, photoCount, likeSum, empty, top, first] = await Promise.all([
    users.count().get(),
    photos.count().get(),
    photos.aggregate({ total: AggregateField.sum("likeCount") }).get(),
    users.where("photoCount", "==", 0).count().get(),
    photos.orderBy("likeCount", "desc").limit(5).get(),
    photos.orderBy("createdAt", "asc").limit(1).get(),
  ]);

  const firstMs = first.docs[0]?.get("createdAt")?.toMillis() as number | undefined;
  const buckets = firstMs === undefined ? [] : hourBuckets(firstMs, nowMs);
  const counts = await Promise.all(
    buckets.map((b) =>
      photos
        .where("createdAt", ">=", Timestamp.fromMillis(b.start))
        .where("createdAt", "<", Timestamp.fromMillis(b.end))
        .count()
        .get(),
    ),
  );

  return {
    guests: guests.data().count,
    photos: photoCount.data().count,
    likes: Number(likeSum.data().total ?? 0),
    guestsWithoutPhotos: empty.data().count,
    topPhotos: top.docs.map((d) => toBlindPhoto(d.id, d.data() as PhotoDoc)),
    perHour: buckets.map((b, i) => ({ start: b.start, count: counts[i].data().count })),
  };
}
