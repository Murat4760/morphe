"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export const MAX_AUTOPLAYING_PREVIEWS = 4;

type ActivityState = { active: string[]; queued: string[] };
type PreviewActivityContextValue = {
  activeIds: string[];
  requestActivity: (id: string) => void;
  releaseActivity: (id: string) => void;
};

const PreviewActivityContext = createContext<PreviewActivityContextValue | null>(null);
const emptyState: ActivityState = { active: [], queued: [] };

function requestIn(state: ActivityState, id: string, limit: number): ActivityState {
  if (state.active.includes(id) || state.queued.includes(id)) return state;
  if (state.active.length < limit) return { active: [...state.active, id], queued: state.queued };
  return { active: state.active, queued: [...state.queued, id] };
}

function releaseIn(state: ActivityState, id: string, limit: number): ActivityState {
  if (!state.active.includes(id) && !state.queued.includes(id)) return state;
  const active = state.active.filter((activeId) => activeId !== id);
  const queued = state.queued.filter((queuedId) => queuedId !== id);
  while (active.length < limit && queued.length > 0) {
    const next = queued.shift();
    if (next) active.push(next);
  }
  return { active, queued };
}

export function PreviewActivityProvider({ children, limit = MAX_AUTOPLAYING_PREVIEWS }: { children: ReactNode; limit?: number }) {
  const [state, setState] = useState<ActivityState>(emptyState);
  const requestActivity = useCallback((id: string) => {
    setState((current) => requestIn(current, id, limit));
  }, [limit]);
  const releaseActivity = useCallback((id: string) => {
    setState((current) => releaseIn(current, id, limit));
  }, [limit]);
  const value = useMemo(
    () => ({ activeIds: state.active, requestActivity, releaseActivity }),
    [state.active, requestActivity, releaseActivity],
  );
  return <PreviewActivityContext.Provider value={value}>{children}</PreviewActivityContext.Provider>;
}

export function usePreviewActivity() {
  const context = useContext(PreviewActivityContext);
  if (!context) throw new Error("usePreviewActivity must be used inside PreviewActivityProvider");
  return context;
}
