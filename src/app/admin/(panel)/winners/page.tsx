import type { Metadata } from "next";
import { WinnersView } from "@/features/winner-picks/WinnersView";
import { loadBlindPicks } from "@/features/winner-picks/picks-tx";
import { env } from "@/lib/env";
import { adminDb } from "@/lib/firebase/admin";

export const metadata: Metadata = { title: "Winners" };

export default async function WinnersPage() {
  const picks = await loadBlindPicks(adminDb);
  return (
    <WinnersView
      photos={picks.photos}
      locked={picks.locked}
      revealedCount={picks.revealedCount}
      limit={env.WINNER_LIMIT}
    />
  );
}
