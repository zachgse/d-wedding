import type { ReserveResult } from "@/lib/limits";
import type { StoredPhoto, UploadInput } from "@/lib/photo-store/types";

export type PhotoMeta = { width: number; height: number; bytes: number };

export type UploadDeps = {
  reserve(uid: string): Promise<ReserveResult>;
  release(uid: string): Promise<void>;
  store: {
    upload(input: UploadInput): Promise<StoredPhoto>;
    destroy(publicId: string): Promise<void>;
  };
  commit(uid: string, stored: StoredPhoto): Promise<string>;
};

export type UploadOutcome =
  | { ok: true; id: string; stored: StoredPhoto }
  | { ok: false; status: 403 | 409 | 500; error: string };

export async function uploadPhoto(
  deps: UploadDeps,
  input: UploadInput,
): Promise<UploadOutcome> {
  const reserved = await deps.reserve(input.uid);
  if (!reserved.ok) {
    return reserved.reason === "closed"
      ? { ok: false, status: 403, error: "Uploads are closed." }
      : { ok: false, status: 409, error: "You have used all your photo slots." };
  }

  let stored: StoredPhoto | undefined;
  try {
    stored = await deps.store.upload(input);
    const id = await deps.commit(input.uid, stored);
    return { ok: true, id, stored };
  } catch (error) {
    console.error("Photo upload failed", error);
    if (stored) await deps.store.destroy(stored.publicId).catch(() => undefined);
    await deps.release(input.uid).catch(() => undefined);
    return { ok: false, status: 500, error: "Upload failed. Please try again." };
  }
}
