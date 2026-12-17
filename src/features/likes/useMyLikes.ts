"use client";

import { collectionGroup, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/client";

export function useMyLikes(uid: string): ReadonlySet<string> {
  const [liked, setLiked] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const q = query(collectionGroup(db, "likes"), where("uid", "==", uid));
    return onSnapshot(
      q,
      (snap) => {
        const ids = snap.docs
          .map((d) => d.ref.parent.parent?.id)
          .filter((id): id is string => !!id);
        setLiked(new Set(ids));
      },
      () => undefined,
    );
  }, [uid]);

  return liked;
}
