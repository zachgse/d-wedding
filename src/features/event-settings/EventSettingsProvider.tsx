"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { db } from "@/lib/firebase/client";

export type EventSettings = {
  loaded: boolean;
  postingEnabled: boolean;
  signupEnabled: boolean;
};

const Context = createContext<EventSettings>({
  loaded: false,
  postingEnabled: false,
  signupEnabled: false,
});

export function EventSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<EventSettings>({
    loaded: false,
    postingEnabled: false,
    signupEnabled: false,
  });

  useEffect(
    () =>
      onSnapshot(
        doc(db, "settings/event"),
        (snap) =>
          setSettings({
            loaded: true,
            postingEnabled: snap.data()?.postingEnabled === true,
            signupEnabled: snap.data()?.signupEnabled === true,
          }),
        () => setSettings((s) => ({ ...s, loaded: true })),
      ),
    [],
  );

  return <Context.Provider value={settings}>{children}</Context.Provider>;
}

export function useEventSettings(): EventSettings {
  return useContext(Context);
}
