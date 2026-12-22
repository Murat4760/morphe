"use client";

/**
 * HoldToConfirm, press-and-hold to run a destructive or irreversible action.
 * Progress fills through the button; releasing early drains it back and
 * cancels. Works with pointer, touch and keyboard (hold Space or Enter).
 *
 * Props: onConfirm, duration (ms, default 1500), tone ("danger" | "neutral" |
 * "accent"), size ("md" | "lg"), label, holdingLabel, doneLabel, resetAfter
 * (ms before it returns to idle, default 2200; 0 = stay done), onProgress,
 * onCancel, theme, disabled. CSS vars: --fd-hold-color, --fd-hold-radius.
 *
 * Browser support: all evergreen browsers (clip-path inset + CSS variables).
 * Accessibility: native <button>; a polite live region announces start,
 * cancel and completion; instructions are linked with aria-describedby.
 * Holding via keyboard cancels on keyup or blur. Reduced motion: no scale or
 * shake, the fill still shows progress.
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import "./hold-to-confirm.css";

export interface HoldToConfirmProps {
  onConfirm?: () => void;
  onCancel?: () => void;
  onProgress?: (p: number) => void;
  duration?: number;
  tone?: "danger" | "neutral" | "accent";
  size?: "md" | "lg";
  label?: ReactNode;
  holdingLabel?: ReactNode;
  doneLabel?: ReactNode;
  resetAfter?: number;
  disabled?: boolean;
  theme?: "light" | "dark";
  icon?: ReactNode;
  className?: string;
  autoDemo?: boolean;
}

type Phase = "idle" | "holding" | "done";

export function HoldToConfirm({
  onConfirm,
  onCancel,
  onProgress,
  duration = 1500,
  tone = "danger",
  size = "lg",
  label = "Hold to confirm",
  holdingLabel = "Keep holding…",
  doneLabel = "Confirmed",
  resetAfter = 2200,
  disabled,
  theme,
  icon,
  className,
  autoDemo = false,
}: HoldToConfirmProps) {
  const hintId = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [msg, setMsg] = useState("");
  const st = useRef({ p: 0, dir: 0, raf: 0, t0: 0, from: 0, phase: "idle" as Phase, key: false });
  const cb = useRef({ onConfirm, onCancel, onProgress, duration, resetAfter });
  cb.current = { onConfirm, onCancel, onProgress, duration, resetAfter };
  const timer = useRef(0);

  const paint = (p: number) => {
    st.current.p = p;
    btn.current?.style.setProperty("--h-p", p.toFixed(4));
    cb.current.onProgress?.(p);
  };
  const setP = (ph: Phase) => {
    st.current.phase = ph;
    setPhase(ph);
  };

  const loop = useCallback((t: number) => {
    const s = st.current;
    if (s.dir === 1) {
      const p = Math.min(1, s.from + (t - s.t0) / cb.current.duration);
      paint(p);
      if (p >= 1) {
        s.dir = 0;
        s.raf = 0;
        setP("done");
        setMsg("Confirmed");
        cb.current.onConfirm?.();
        if (cb.current.resetAfter > 0)
          timer.current = window.setTimeout(() => {
            paint(0);
            setP("idle");
            setMsg("");
          }, cb.current.resetAfter);
        return;
      }
    } else if (s.dir === -1) {
      const k = Math.min(1, (t - s.t0) / (260 + 240 * s.from));
      const p = s.from * (1 - (1 - Math.pow(1 - k, 3)));
      paint(k >= 1 ? 0 : p);
      if (k >= 1) {
        s.dir = 0;
        s.raf = 0;
        return;
      }
    }
    s.raf = requestAnimationFrame(loop);
  }, []);

  const start = useCallback(() => {
    const s = st.current;
    if (disabled || s.phase === "done") return;
    cancelAnimationFrame(s.raf);
    window.clearTimeout(timer.current);
    s.dir = 1;
    s.from = s.p;
    s.t0 = performance.now();
    setP("holding");
    setMsg("Hold to confirm");
    s.raf = requestAnimationFrame(loop);
  }, [disabled, loop]);

  const stop = useCallback(() => {
    const s = st.current;
    if (s.phase !== "holding") return;
    cancelAnimationFrame(s.raf);
    s.dir = -1;
    s.from = s.p;
    s.t0 = performance.now();
    setP("idle");
    setMsg("Cancelled");
    cb.current.onCancel?.();
    s.raf = requestAnimationFrame(loop);
  }, [loop]);

  useEffect(() => {
    if (!autoDemo) return undefined;
    const reducedStandalone =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !btn.current?.closest("[data-preview-item]");
    if (reducedStandalone) return undefined;
    const demoTimer = window.setTimeout(start, 650);
    return () => window.clearTimeout(demoTimer);
  }, [autoDemo, start]);

  useEffect(
    () => () => {
      cancelAnimationFrame(st.current.raf);
      window.clearTimeout(timer.current);
    },
    [],
  );

  const shown = phase === "done" ? doneLabel : phase === "holding" ? holdingLabel : label;

  return (
    <span className={`fd-hold${className ? " " + className : ""}`} data-fd-theme={theme} data-tone={tone} data-size={size} data-phase={phase}>
      <button
        ref={btn}
        type="button"
        className="fd-hold-btn"
        disabled={disabled}
        aria-describedby={hintId}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            st.current.key = true;
            start();
          }
        }}
        onKeyUp={(e) => {
          if ((e.key === " " || e.key === "Enter") && st.current.key) {
            st.current.key = false;
            stop();
          }
        }}
        onBlur={() => {
          st.current.key = false;
          stop();
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="fd-hold-face" data-layer="base">
          {icon && <span className="fd-hold-icon">{icon}</span>}
          <span className="fd-hold-text">{shown}</span>
        </span>
        <span className="fd-hold-fill" aria-hidden="true">
          <span className="fd-hold-face" data-layer="on">
            {phase === "done" ? (
              <svg aria-hidden="true" focusable="false" className="fd-hold-check" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            ) : (
              icon && <span className="fd-hold-icon">{icon}</span>
            )}
            <span className="fd-hold-text">{shown}</span>
          </span>
        </span>
      </button>
      <span id={hintId} className="fd-hold-sr">
        Press and hold for {(duration / 1000).toFixed(1)} seconds, or hold the Space key.
      </span>
      <span className="fd-hold-sr" role="status" aria-live="polite">{msg}</span>
    </span>
  );
}

export default HoldToConfirm;
