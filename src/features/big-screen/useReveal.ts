"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/client";
import { revealDocSchema } from "@/lib/schemas";
import type { RevealItem, RevealStatus } from "@/lib/types";

export type RevealView = { status: RevealStatus; total: number; items: RevealItem[] };

export function useReveal(): { reveal: RevealView | undefined; error: boolean } {
  const [reveal, setReveal] = useState<RevealView>();
  const [error, setError] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        doc(db, "reveal", "current"),
        (snap) => {
          setError(false);
          const parsed = revealDocSchema.safeParse(
            snap.data() ?? { status: "waiting", total: 0, items: [] },
          );
          if (parsed.success) setReveal(parsed.data);
        },
        () => setError(true),
      ),
    [],
  );

  return { reveal, error };
}
