import type { BlindPhoto, PhotoDoc } from "./types";

type BlindSource = Pick<PhotoDoc, "publicId" | "url" | "width" | "height" | "createdAt">;

export function toBlindPhoto(id: string, doc: BlindSource): BlindPhoto {
  return {
    id,
    publicId: doc.publicId,
    url: doc.url,
    width: doc.width,
    height: doc.height,
    createdAt: doc.createdAt.toMillis(),
  };
}
