"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import "./pay-it-forward-board.css";

type PayItForwardBoardProps = {
  noun?: string;
  plural?: string;
  defaultCount?: number;
  maxCount?: number;
  autoDemonstrate?: boolean;
  onCountChange?: (count: number) => void;
  className?: string;
};

const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

function numberInWords(value: number) {
  return words[value] ?? String(value);
}

function clampCount(value: number, max: number) {
  return Math.max(0, Math.min(max, Math.round(value)));
}

function usePreviewReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function PayItForwardBoard({
  noun = "coffee",
  plural = "coffees",
  defaultCount = 3,
  maxCount = 6,
  autoDemonstrate = false,
  onCountChange,
  className = "",
}: PayItForwardBoardProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const motionReduced = reduced !== false;
  const max = Math.max(1, Math.min(10, Math.round(maxCount)));
  const [count, setCount] = useState(() => clampCount(defaultCount, max));
  const [entering, setEntering] = useState<number | null>(null);
  const [leaving, setLeaving] = useState<number | null>(null);
  const countRef = useRef(count);
  const busyRef = useRef(false);
  const interactedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const finishAfter = (work: () => void, duration: number) => {
    const timer = window.setTimeout(() => {
      busyRef.current = false;
      work();
    }, motionReduced ? 35 : duration);
    timersRef.current.push(timer);
  };

  const leaveOne = (userInitiated = true) => {
    const current = countRef.current;
    if (userInitiated) interactedRef.current = true;
    if (busyRef.current || current >= max) return;
    busyRef.current = true;
    setEntering(current);
    countRef.current = current + 1;
    setCount(current + 1);
    onCountChange?.(current + 1);
    finishAfter(() => setEntering(null), 620);
  };

  const takeOne = (userInitiated = true) => {
    const current = countRef.current;
    if (userInitiated) interactedRef.current = true;
    if (busyRef.current || current <= 0) return;
    const index = current - 1;
    busyRef.current = true;
    setLeaving(index);
    countRef.current = current - 1;
    setCount(current - 1);
    onCountChange?.(current - 1);
    finishAfter(() => setLeaving(null), 460);
  };

  useEffect(() => {
    if (!autoDemonstrate || reduced !== false) return undefined;
    const first = window.setTimeout(() => {
      if (!interactedRef.current) takeOne(false);
    }, 420);
    const second = window.setTimeout(() => {
      if (!interactedRef.current) leaveOne(false);
    }, 1060);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, [autoDemonstrate, reduced]);

  const busy = entering !== null || leaving !== null;
  const itemLabel = count === 1 ? noun : plural;
  const countText = `${numberInWords(count)} ${itemLabel} waiting`;

  return (
    <section ref={rootRef} className={`pif ${className}`.trim()} aria-label="Pay it forward board">
      <div className="pif-board">
        <div className="pif-head">
          <div className="pif-title">
            <h2>Pay it forward</h2>
            <p>No payment here</p>
          </div>
          <p className="pif-count" role="status">{countText}</p>
        </div>

        <div className="pif-hooks" aria-hidden="true">
          {Array.from({ length: max }, (_, index) => {
            const active = index < count || index === leaving;
            const state = index === entering ? "entering" : index === leaving ? "leaving" : "rest";
            return (
              <div className="pif-hook" data-filled={index < count} key={index}>
                <span className="pif-peg" />
                {active && (
                  <span className="pif-ticket" data-state={state}>
                    <svg viewBox="0 0 28 24" focusable="false" aria-hidden="true">
                      <path d="M6 10h13v7a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5v-7Z" />
                      <path d="M19 12h2.5a3 3 0 0 1 0 6H19" />
                      <path d="M10 2c-1.2 1.4-1.2 2.8 0 4.2M15 2c-1.2 1.4-1.2 2.8 0 4.2" />
                    </svg>
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="pif-actions">
          <button
            type="button"
            className="pif-action pif-leave"
            disabled={busy || count >= max}
            aria-label={`Leave one ${noun}`}
            onClick={() => leaveOne()}
          >
            Leave one
          </button>
          <button
            type="button"
            className="pif-action"
            disabled={busy || count <= 0}
            aria-label={`Take one ${noun}`}
            onClick={() => takeOne()}
          >
            Take one
          </button>
        </div>
      </div>
    </section>
  );
}
