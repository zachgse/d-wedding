"use client";

import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/client";

export type MyPhoto = {
  id: string;
  publicId: string;
  url: string;
  width: number;
  height: number;
};

export function useMyPhotos(uid: string) {
  const [photos, setPhotos] = useState<MyPhoto[]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, "photos"),
      where("uid", "==", uid),
      orderBy("createdAt", "desc"),
    );
    return onSnapshot(
      q,
      (snap) => {
        setError(false);
        setPhotos(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              publicId: data.publicId,
              url: data.url,
              width: data.width,
              height: data.height,
            };
          }),
        );
      },
      () => setError(true),
    );
  }, [uid]);

  return { photos, error };
}
