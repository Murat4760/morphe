"use client";

import { useSyncExternalStore } from "react";

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
  }

  const legacyMq = mq as MediaQueryList & {
    addListener: (listener: () => void) => void;
    removeListener: (listener: () => void) => void;
  };
  legacyMq.addListener(callback);
  return () => legacyMq.removeListener(callback);
}

function getReducedMotionSnapshot() {
  // Inside a library preview the demo only mounts after an explicit Play, so motion is
  // opted into there; standalone frames and client sites keep the media query verdict.
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.querySelector("[data-preview-item]")
  );
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);
}
