"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type LiveWebglContextValue = {
  activeId: string | null;
  requestLive: (id: string) => void;
  releaseLive: (id: string) => void;
};

const LiveWebglContext = createContext<LiveWebglContextValue | null>(null);

export function LiveWebglProvider({ children }: { children: ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const requestLive = useCallback((id: string) => setActiveId(id), []);
  const releaseLive = useCallback((id: string) => {
    setActiveId((current) => (current === id ? null : current));
  }, []);
  const value = useMemo<LiveWebglContextValue>(() => ({ activeId, requestLive, releaseLive }), [activeId, requestLive, releaseLive]);
  return <LiveWebglContext.Provider value={value}>{children}</LiveWebglContext.Provider>;
}

export function useLiveWebgl() {
  const context = useContext(LiveWebglContext);
  if (!context) throw new Error("useLiveWebgl must be used inside LiveWebglProvider");
  return context;
}
