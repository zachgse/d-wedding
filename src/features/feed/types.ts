import type { Timestamp } from "firebase/firestore";

export type ClientPhoto = {
  id: string;
  authorName: string;
  publicId: string;
  url: string;
  width: number;
  height: number;
  likeCount: number;
  createdAt: Timestamp;
};

export function toClientPhoto(id: string, data: Record<string, unknown>): ClientPhoto {
  return {
    id,
    authorName: String(data.authorName ?? ""),
    publicId: String(data.publicId ?? ""),
    url: String(data.url ?? ""),
    width: Number(data.width ?? 1),
    height: Number(data.height ?? 1),
    likeCount: Number(data.likeCount ?? 0),
    createdAt: data.createdAt as Timestamp,
  };
}
