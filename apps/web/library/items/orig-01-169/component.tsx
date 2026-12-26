"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import "./permission-primer.css";

type PrimerState = "prompt" | "granted" | "manual" | "blocked";

export type PermissionPrimerProps = {
  autoDemo?: boolean;
  initialState?: PrimerState;
  onStateChange?: (state: PrimerState) => void;
  className?: string;
};

const stateNames: Record<PrimerState, string> = {
  prompt: "Ask first",
  granted: "Allowed",
  manual: "Manual",
  blocked: "Blocked",
};

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [motionAllowed, setMotionAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMotionAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return motionAllowed;
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="pmp-pin">
      <path
        d="M12 20s6.5-5.5 6.5-10.4A6.5 6.5 0 0 0 12 3a6.5 6.5 0 0 0-6.5 6.6C5.5 14.5 12 20 12 20Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.6" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export default function PermissionPrimer({
  autoDemo = false,
  initialState = "prompt",
  onStateChange,
  className = "",
}: PermissionPrimerProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = usePreviewAwareMotion(rootRef);
  const interruptedRef = useRef(false);
  const baseId = useId().replace(/:/g, "");
  const [state, setState] = useState<PrimerState>(initialState);

  useEffect(() => {
    setState(initialState);
  }, [initialState]);

  useEffect(() => {
    if (!autoDemo || motionAllowed === null) return undefined;
    if (interruptedRef.current) return undefined;
    if (motionAllowed === false) {
      setState("prompt");
      return undefined;
    }

    interruptedRef.current = false;
    const sequence: Array<[number, PrimerState]> = [
      [320, "granted"],
      [680, "manual"],
      [1040, "blocked"],
      [1400, "prompt"],
    ];
    const timers = sequence.map(([delay, next]) =>
      window.setTimeout(() => {
        if (!interruptedRef.current) setState(next);
      }, delay),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, motionAllowed]);

  const chooseState = (next: PrimerState) => {
    interruptedRef.current = true;
    setState(next);
    onStateChange?.(next);
  };

  const actions: Record<PrimerState, Array<{ label: string; next: PrimerState; primary?: boolean }>> = {
    prompt: [
      { label: "Not now", next: "manual" },
      { label: "Allow location", next: "granted", primary: true },
    ],
    granted: [
      { label: "Start again", next: "prompt" },
      { label: "Use manual", next: "manual", primary: true },
    ],
    manual: [
      { label: "Start again", next: "prompt" },
      { label: "Use location", next: "granted", primary: true },
    ],
    blocked: [
      { label: "Start again", next: "prompt" },
      { label: "Check again", next: "granted", primary: true },
    ],
  };

  return (
    <section
      ref={rootRef}
      className={`pmp-root ${className}`.trim()}
      data-motion={motionAllowed === true ? "on" : "off"}
      data-state={state}
      aria-labelledby={`${baseId}-title`}
      onPointerDownCapture={() => {
        interruptedRef.current = true;
      }}
      onKeyDownCapture={() => {
        interruptedRef.current = true;
      }}
    >
      <div className="pmp-card">
        <header className="pmp-head">
          <div className="pmp-head-copy">
            <p className="pmp-kicker">Before the browser asks</p>
            <h2 className="pmp-heading" id={`${baseId}-title`}>Location permission</h2>
          </div>
          <div className="pmp-state" aria-hidden="true">
            <PinIcon />
            <span>{stateNames[state]}</span>
          </div>
        </header>

        <div className="pmp-panel-wrap">
          <div className="pmp-panel" key={state}>
            {state === "prompt" && (
              <>
                <h3 className="pmp-title">Use your location?</h3>
                <p className="pmp-copy">
                  It can estimate your walk and the simplest route. Hours, the menu and 020 555 0100 work without it.
                </p>
                <ul className="pmp-facts" aria-label="What works without location">
                  <li>Hours</li>
                  <li>Menu</li>
                  <li>Phone</li>
                </ul>
              </>
            )}

            {state === "granted" && (
              <>
                <h3 className="pmp-title">Location is on</h3>
                <p className="pmp-copy">Sample answer: about an 8 minute walk. You can change this later in browser settings.</p>
                <p className="pmp-result"><strong>8 min</strong><span>sample walk time</span></p>
              </>
            )}

            {state === "manual" && (
              <>
                <h3 className="pmp-title">No location needed</h3>
                <div className="pmp-field">
                  <label htmlFor={`${baseId}-postcode`}>Postcode start</label>
                  <input
                    id={`${baseId}-postcode`}
                    name="postcode-start"
                    type="text"
                    autoComplete="postal-code"
                    inputMode="text"
                    spellCheck={false}
                    placeholder="E2…"
                    defaultValue=""
                  />
                </div>
                <p className="pmp-note">Nothing leaves this card.</p>
              </>
            )}

            {state === "blocked" && (
              <>
                <h3 className="pmp-title">Location is blocked</h3>
                <p className="pmp-copy">
                  Open the browser padlock or site settings, set Location to Allow, then check again. The menu and hours still work.
                </p>
                <ol className="pmp-steps">
                  <li>Padlock</li>
                  <li>Site settings</li>
                  <li>Allow</li>
                </ol>
              </>
            )}
          </div>
        </div>

        <footer className="pmp-actions">
          {actions[state].map((action) => (
            <button
              key={action.label}
              type="button"
              className={action.primary ? "pmp-button pmp-primary" : "pmp-button pmp-secondary"}
              onClick={() => chooseState(action.next)}
            >
              {action.label}
            </button>
          ))}
        </footer>

        <p className="pmp-simulation">Simulation only; the browser is never asked.</p>
        <p className="pmp-sr-only" role="status" aria-live="polite">{stateNames[state]}</p>
      </div>
    </section>
  );
}
