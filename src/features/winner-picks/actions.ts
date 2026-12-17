"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth/session";
import { env } from "@/lib/env";
import { adminDb } from "@/lib/firebase/admin";
import { idListSchema, idSchema } from "@/lib/schemas";
import type { ActionResult } from "@/lib/types";
import { z } from "zod";
import {
  lockWinnersTx,
  reorderPicksTx,
  revealNextTx,
  togglePickTx,
  unlockWinnersTx,
  type PicksFailure,
  type PicksResult,
} from "./picks-tx";

const MESSAGES: Record<PicksFailure, string> = {
  locked: "Winners are locked.",
  limit: "You have picked the maximum number of winners.",
  mismatch: "The list changed. Reload and try again.",
  empty: "Pick at least one photo first.",
  "not-locked": "Winners are not locked.",
  revealed: "Winners can't be unlocked after the first reveal.",
  "not-found": "That photo no longer exists.",
};

type Picked = { photoIds: string[]; picked?: boolean };

function toAction(result: PicksResult): ActionResult<Picked> {
  if (!result.ok) return { ok: false, error: MESSAGES[result.reason] };
  revalidatePath("/admin/winners");
  return { ok: true, data: { photoIds: result.photoIds, picked: result.picked } };
}

async function guard(): Promise<ActionResult<never> | null> {
  return (await getAdminSession()) ? null : { ok: false, error: "Not allowed." };
}

export async function togglePick(photoId: string): Promise<ActionResult<Picked>> {
  const denied = await guard();
  if (denied) return denied;
  const id = idSchema.safeParse(photoId);
  if (!id.success) return { ok: false, error: "Invalid photo." };
  return toAction(await togglePickTx(adminDb, id.data, env.WINNER_LIMIT));
}

export async function reorderPicks(photoIds: unknown): Promise<ActionResult<Picked>> {
  const denied = await guard();
  if (denied) return denied;
  const ids = idListSchema.safeParse(photoIds);
  if (!ids.success) return { ok: false, error: "Invalid list." };
  return toAction(await reorderPicksTx(adminDb, ids.data));
}

export async function lockWinners(): Promise<ActionResult<Picked>> {
  const denied = await guard();
  if (denied) return denied;
  const result = toAction(await lockWinnersTx(adminDb));
  if (result.ok) revalidatePath("/admin/settings");
  return result;
}

export async function unlockWinners(): Promise<ActionResult<Picked>> {
  const denied = await guard();
  if (denied) return denied;
  return toAction(await unlockWinnersTx(adminDb));
}

const rankSchema = z.number().int().min(1).max(50);

export async function revealNext(
  expectedRank: number,
): Promise<ActionResult<{ rank: number; done: boolean }>> {
  const denied = await guard();
  if (denied) return denied;
  const rank = rankSchema.safeParse(expectedRank);
  if (!rank.success) return { ok: false, error: "Invalid rank." };
  const result = await revealNextTx(adminDb, rank.data);
  if (result.ok) {
    revalidatePath("/admin/winners");
    return { ok: true, data: { rank: result.rank, done: result.done } };
  }
  const messages = {
    "not-locked": "Lock the winners first.",
    finished: "Every winner has been revealed.",
    stale: "That reveal already happened. The screen is up to date.",
    "missing-photo": "A winning photo is missing.",
  } as const;
  return { ok: false, error: messages[result.reason] };
}
