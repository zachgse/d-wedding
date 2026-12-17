"use client";

import {
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
} from "firebase/firestore";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { db } from "@/lib/firebase/client";
import { mergeFeed } from "./feed-merge";
import { toClientPhoto, type ClientPhoto } from "./types";

const PAGE = 20;
const SCROLLED_PX = 300;

export function useFeed() {
  const [live, setLive] = useState<ClientPhoto[]>();
  const [older, setOlder] = useState<ReadonlyMap<string, ClientPhoto>>(new Map());
  const [held, setHeld] = useState<ReadonlySet<string>>(new Set());
  const [exhausted, setExhausted] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const known = useRef(new Set<string>());
  const prevLive = useRef<ClientPhoto[]>([]);
  const loadingRef = useRef(false);

  useEffect(() => {
    const q = query(collection(db, "photos"), orderBy("createdAt", "desc"), limit(PAGE));
    let first = true;
    return onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => toClientPhoto(d.id, d.data()));
        const ids = new Set(docs.map((d) => d.id));
        const fresh = docs.filter((d) => !known.current.has(d.id)).map((d) => d.id);
        docs.forEach((d) => known.current.add(d.id));
        const windowFull = snap.docs.length >= PAGE;
        const pushedOut = windowFull
          ? prevLive.current.filter((p) => !ids.has(p.id))
          : [];
        prevLive.current = docs;
        const holdNew = !first && window.scrollY > SCROLLED_PX;
        first = false;
        setError(false);
        setLive(docs);
        if (pushedOut.length > 0) {
          setOlder((prev) => {
            const next = new Map(prev);
            pushedOut.forEach((p) => next.set(p.id, p));
            return next;
          });
        }
        setHeld((prev) => {
          const next = new Set([...prev].filter((id) => ids.has(id)));
          if (holdNew) fresh.forEach((id) => next.add(id));
          return next.size === prev.size && [...next].every((id) => prev.has(id))
            ? prev
            : next;
        });
        if (snap.docs.length < PAGE) setExhausted(true);
      },
      () => setError(true),
    );
  }, []);

  const photos = useMemo(() => mergeFeed(live ?? [], older, held), [live, older, held]);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || exhausted || !live) return;
    const oldest = photos[photos.length - 1] ?? live[live.length - 1];
    if (!oldest) return;
    loadingRef.current = true;
    setLoadingMore(true);
    try {
      const snap = await getDocs(
        query(
          collection(db, "photos"),
          orderBy("createdAt", "desc"),
          startAfter(oldest.createdAt),
          limit(PAGE),
        ),
      );
      setOlder((prev) => {
        const next = new Map(prev);
        snap.docs.forEach((d) => next.set(d.id, toClientPhoto(d.id, d.data())));
        return next;
      });
      if (snap.docs.length < PAGE) setExhausted(true);
    } catch {
      setError(true);
    } finally {
      loadingRef.current = false;
      setLoadingMore(false);
    }
  }, [exhausted, live, photos]);

  const updateOlder = useCallback((id: string, photo: ClientPhoto | null) => {
    setOlder((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Map(prev);
      if (photo) next.set(id, photo);
      else next.delete(id);
      return next;
    });
  }, []);

  const showHeld = useCallback(() => setHeld(new Set()), []);
  const liveIds = useMemo(() => new Set((live ?? []).map((p) => p.id)), [live]);
  const heldCount = live ? live.filter((p) => held.has(p.id)).length : 0;

  return {
    photos,
    loading: live === undefined && !error,
    error,
    exhausted,
    loadingMore,
    loadMore,
    updateOlder,
    liveIds,
    heldCount,
    showHeld,
  };
}
