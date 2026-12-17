import "server-only";
import { env } from "@/lib/env";
import { createCloudinaryStore } from "./cloudinary";
import { createFakeStore } from "./fake";
import type { PhotoStore } from "./types";

let store: PhotoStore | undefined;

export function getPhotoStore(): PhotoStore {
  store ??= env.PHOTO_STORE === "fake" ? createFakeStore() : createCloudinaryStore();
  return store;
}

export type { PhotoStore, StoredPhoto, UploadInput } from "./types";
