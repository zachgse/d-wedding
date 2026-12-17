"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useRef } from "react";
import { db } from "@/lib/firebase/client";
import { toClientPhoto, type ClientPhoto } from "./types";

export function useVisibleSubscription(
  photoId: string,
  enabled: boolean,
  onChange: (photo: ClientPhoto | null) => void,
) {
  const ref = useRef<HTMLElement>(null);
  const callback = useRef(onChange);

  useEffect(() => {
    callback.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const node = ref.current;
    if (!enabled || !node) return;
    let unsubscribe: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !unsubscribe) {
          unsubscribe = onSnapshot(
            doc(db, "photos", photoId),
            (snap) =>
              callback.current(
                snap.exists() ? toClientPhoto(snap.id, snap.data()) : null,
              ),
            () => undefined,
          );
        } else if (!entry.isIntersecting && unsubscribe) {
          unsubscribe();
          unsubscribe = undefined;
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      unsubscribe?.();
    };
  }, [photoId, enabled]);

  return ref;
}
