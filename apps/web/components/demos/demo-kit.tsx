"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

export function PlayControl({
  reduced,
  label,
  onPress,
}: {
  reduced: boolean;
  label: string;
  onPress: () => void;
}) {
  if (reduced) return <p className="text-t16 text-steel">Motion is off on this device.</p>;
  return (
    <button type="button" className="btn btn-ghost" onClick={onPress}>
      {label}
    </button>
  );
}

export function Stage({ children, controls }: { children: React.ReactNode; controls?: React.ReactNode }) {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center gap-6 py-6">
      <div className="flex w-full min-w-0 flex-1 items-center justify-center">{children}</div>
      {controls && <div className="flex flex-wrap items-center justify-center gap-3">{controls}</div>}
    </div>
  );
}
