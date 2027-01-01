"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import "./offline-menu-copy.css";

export type OfflineMenuCopyProps = {
  initialKept?: boolean;
  sizeLabel?: string;
  updatedLabel?: string;
  autoAction?: "keep" | "update" | null;
  busyMilliseconds?: number;
  onKeep?: () => void;
  onUpdate?: () => void;
  onRemove?: () => void;
  className?: string;
};

type CopyAction = "keep" | "update";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function OfflineMenuCopy({
  initialKept = false,
  sizeLabel = "2.4 MB",
  updatedLabel = "24 Dec, 18:00",
  autoAction = null,
  busyMilliseconds = 1500,
  onKeep,
  onUpdate,
  onRemove,
  className = "",
}: OfflineMenuCopyProps) {
  const rootRef = useRef<HTMLElement>(null);
  const sweepRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const userActed = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [kept, setKept] = useState(initialKept);
  const [busy, setBusy] = useState<CopyAction | null>(null);
  const [updated, setUpdated] = useState(updatedLabel);

  const startAction = (action: CopyAction, automatic = false) => {
    if (busy || (action === "keep" && kept) || (action === "update" && !kept)) return;
    if (!automatic) userActed.current = true;
    setBusy(action);
  };

  useEffect(() => {
    if (!autoAction || reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!userActed.current) startAction(autoAction, true);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [autoAction, reduced]);

  useEffect(() => {
    if (!busy) return undefined;
    const animate = reduced === false;
    const duration = animate ? Math.max(500, busyMilliseconds) : 240;
    let animation: Animation | null = null;
    if (animate && sweepRef.current) {
      animation = sweepRef.current.animate(
        [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
        { duration, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
      );
    }
    const timer = window.setTimeout(() => {
      setKept(true);
      setUpdated("Just now");
      setBusy(null);
      if (busy === "keep") onKeep?.();
      else onUpdate?.();
    }, duration);
    return () => {
      animation?.cancel();
      window.clearTimeout(timer);
    };
  }, [busy, busyMilliseconds, onKeep, onUpdate, reduced]);

  useEffect(() => {
    if (reduced !== false || busy) return undefined;
    const node = statusRef.current;
    if (!node) return undefined;
    const entrance = node.animate(
      [
        { opacity: 0.35, transform: "translateY(0.25em)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 230, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => entrance.cancel();
  }, [busy, kept, reduced]);

  const removeCopy = () => {
    if (busy || !kept) return;
    userActed.current = true;
    setKept(false);
    onRemove?.();
  };

  const title = busy
    ? busy === "keep"
      ? "Keeping menu copy…"
      : "Updating menu copy…"
    : kept
      ? "Menu is kept on this phone"
      : "Menu is not kept on this phone";
  const detail = kept
    ? `${sizeLabel} on this phone · Updated ${updated}`
    : `${sizeLabel} needed · Menu updated ${updated}`;

  return (
    <section ref={rootRef} className={`omc ${className}`.trim()} aria-label="Offline menu copy">
      <div className="omc-status" ref={statusRef} aria-live="polite" aria-atomic="true">
        <span className={`omc-dot${kept ? " omc-dot-kept" : ""}`} aria-hidden="true" />
        <span className="omc-text">
          <strong className="omc-title">{title}</strong>
          <span className="omc-detail">{detail}</span>
        </span>
      </div>

      <div className="omc-progress" aria-hidden={busy ? undefined : true}>
        {busy ? (
          <>
            <span className="omc-progress-track" aria-hidden="true">
              <span className="omc-progress-sweep" ref={sweepRef} />
            </span>
            <span className="omc-progress-label" role="status">
              {busy === "keep" ? "Keeping a local copy" : "Checking for a newer menu"}
            </span>
          </>
        ) : null}
      </div>

      <div className="omc-actions" aria-label="Offline menu actions">
        <button
          className="omc-button omc-button-primary"
          type="button"
          disabled={busy !== null || kept}
          onClick={() => startAction("keep")}
        >
          Keep
        </button>
        <button
          className="omc-button omc-button-primary"
          type="button"
          disabled={busy !== null || !kept}
          onClick={() => startAction("update")}
        >
          Update
        </button>
        <button className="omc-button" type="button" disabled={busy !== null || !kept} onClick={removeCopy}>
          Remove
        </button>
      </div>
    </section>
  );
}
