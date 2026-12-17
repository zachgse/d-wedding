import type { ActionResult } from "@/lib/types";

export type Actor = { uid: string; admin: boolean };

export type RemoveResult =
  | { status: "ok"; publicId: string }
  | { status: "not-found" | "forbidden" | "closed" | "picked" };

export type DeleteDeps = {
  removePhoto(photoId: string, actor: Actor): Promise<RemoveResult>;
  deleteLikes(photoId: string): Promise<void>;
  destroyFile(publicId: string): Promise<void>;
  log(message: string, error: unknown): void;
};

const MESSAGES = {
  "not-found": "That photo is already gone.",
  forbidden: "You can only delete your own photos.",
  closed: "Uploads are closed, so photos can't be deleted now.",
  picked: "This photo is a winner and can't be deleted.",
} as const;

const GUEST_PICKED = "This photo can't be deleted right now.";

export async function deletePhotoCore(
  deps: DeleteDeps,
  actor: Actor,
  photoId: string,
): Promise<ActionResult> {
  const result = await deps.removePhoto(photoId, actor);
  if (result.status !== "ok") {
    const error =
      result.status === "picked" && !actor.admin ? GUEST_PICKED : MESSAGES[result.status];
    return { ok: false, error };
  }
  await deps.deleteLikes(photoId).catch((e) => deps.log("deleteLikes failed", e));
  await deps.destroyFile(result.publicId).catch((e) => deps.log("destroyFile failed", e));
  return { ok: true };
}
