"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";

import "./reheat-at-home-card.css";

export type ReheatMethod = {
  id: string;
  label: string;
  heat: string;
  baseMinutes: number;
  minutesPerExtraPortion: number;
  tip: string;
};

type ReheatAtHomeCardProps = {
  dish: string;
  methods: ReheatMethod[];
  initialPortions?: number;
  minPortions?: number;
  maxPortions?: number;
  autoDemo?: boolean;
  className?: string;
};

const ringRadius = 42;
const ringLength = 2 * Math.PI * ringRadius;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatClock(totalSeconds: number) {
  const whole = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(whole / 60);
  const seconds = whole % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function usePreviewMotion(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setAllowed(!query.matches || inPreview);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function ReheatAtHomeCard({
  dish,
  methods,
  initialPortions = 2,
  minPortions = 1,
  maxPortions = 4,
  autoDemo = false,
  className = "",
}: ReheatAtHomeCardProps) {
  const rootRef = useRef<HTMLElement>(null);
  const methodRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const interactedRef = useRef(false);
  const motionAllowed = usePreviewMotion(rootRef);
  const firstMethod = methods[0]?.id ?? "";
  const lower = Math.max(1, Math.round(minPortions));
  const upper = Math.max(lower, Math.round(maxPortions));
  const startingPortions = clamp(Math.round(initialPortions), lower, upper);
  const [methodId, setMethodId] = useState(firstMethod);
  const [portions, setPortions] = useState(startingPortions);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const method = useMemo(
    () => methods.find((entry) => entry.id === methodId) ?? methods[0],
    [methodId, methods],
  );

  const totalSeconds = useMemo(() => {
    if (!method) return 0;
    const minutes = method.baseMinutes + method.minutesPerExtraPortion * (portions - 1);
    return Math.max(30, Math.round(minutes * 60));
  }, [method, portions]);

  const [remaining, setRemaining] = useState(totalSeconds);

  useEffect(() => {
    setRemaining(totalSeconds);
    setRunning(false);
    setFinished(false);
  }, [totalSeconds]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (remaining > 0) return;
    setRunning(false);
    setFinished(true);
    setAnnouncement(`${method?.label ?? "Reheat"} time is up for ${dish}.`);
  }, [remaining, dish, method?.label]);

  const resetTimer = useCallback(() => {
    setRunning(false);
    setFinished(false);
    setRemaining(totalSeconds);
  }, [totalSeconds]);

  const startTimer = useCallback((resumeFrom?: number) => {
    if (!method) return;
    const resuming = !finished && typeof resumeFrom === "number" && resumeFrom > 0 && resumeFrom < totalSeconds;
    setRemaining((current) => (current === 0 || finished ? totalSeconds : current));
    setFinished(false);
    setRunning(true);
    setAnnouncement(resuming
      ? `${method.label} timer resumed with ${formatClock(resumeFrom)} remaining.`
      : `${method.label} timer started for ${formatClock(totalSeconds)}.`);
  }, [finished, method, totalSeconds]);

  useEffect(() => {
    if (!autoDemo || motionAllowed !== true || !method) return undefined;
    const timer = window.setTimeout(() => {
      if (!interactedRef.current) startTimer();
    }, 650);
    return () => window.clearTimeout(timer);
  }, [autoDemo, method, motionAllowed, startTimer]);

  if (!methods.length || !method) {
    return (
      <section ref={rootRef} className={`rhc ${className}`.trim()}>
        <p className="rhc-empty">No reheating methods are available.</p>
      </section>
    );
  }

  const markInteracted = () => {
    interactedRef.current = true;
  };

  const chooseMethod = (id: string) => {
    if (id === methodId) return;
    markInteracted();
    setMethodId(id);
    resetTimer();
    const next = methods.find((entry) => entry.id === id);
    if (next) setAnnouncement(`${next.label} method chosen.`);
  };

  const changePortions = (direction: -1 | 1) => {
    markInteracted();
    setPortions((current) => {
      const next = clamp(current + direction, lower, upper);
      if (next !== current) {
        setRunning(false);
        setFinished(false);
        setAnnouncement(`${next} portions chosen.`);
      }
      return next;
    });
  };

  const toggleTimer = () => {
    markInteracted();
    if (running) {
      setRunning(false);
      setAnnouncement(`Timer paused at ${formatClock(remaining)}.`);
      return;
    }
    startTimer(remaining);
  };

  const onMethodsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = methods.findIndex((entry) => entry.id === methodId);
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = index + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = index - 1;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = methods.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const wrapped = (nextIndex + methods.length) % methods.length;
    chooseMethod(methods[wrapped].id);
    methodRefs.current[wrapped]?.focus();
  };

  const progress = totalSeconds ? remaining / totalSeconds : 0;
  const timeText = formatClock(remaining);
  const buttonText = running ? "Pause" : finished ? "Start again" : remaining === totalSeconds ? "Start timer" : "Resume";

  return (
    <section
      ref={rootRef}
      className={`rhc ${className}`.trim()}
      aria-label={`Reheat ${dish} at home`}
      onPointerDown={markInteracted}
      onFocusCapture={markInteracted}
    >
      <div className="rhc-card">
        <header className="rhc-head">
          <div className="rhc-heading">
            <p className="rhc-kicker">Takeaway note</p>
            <h2 className="rhc-title">Reheat {dish}</h2>
          </div>
          <p className="rhc-portion-note">{portions} portion{portions === 1 ? "" : "s"}</p>
        </header>

        <div className="rhc-methods" role="radiogroup" aria-label="Reheating method" onKeyDown={onMethodsKeyDown}>
          {methods.map((entry, index) => {
            const selected = entry.id === method.id;
            return (
              <button
                key={entry.id}
                ref={(element) => {
                  methodRefs.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                className="rhc-method"
                data-selected={selected}
                onClick={() => chooseMethod(entry.id)}
              >
                {entry.label}
              </button>
            );
          })}
        </div>

        <div className="rhc-main">
          <div className="rhc-dial" aria-hidden="true">
            <svg className="rhc-ring" viewBox="0 0 100 100" focusable="false">
              <circle className="rhc-ring-track" cx="50" cy="50" r={ringRadius} />
              <circle
                className="rhc-ring-progress"
                cx="50"
                cy="50"
                r={ringRadius}
                transform="rotate(-90 50 50)"
                strokeDasharray={ringLength}
                strokeDashoffset={ringLength * (1 - progress)}
              />
            </svg>
            <span className="rhc-time">{timeText}</span>
          </div>

          <div className="rhc-result">
            <p className="rhc-heat">{method.heat}</p>
            <p className="rhc-plan">
              {formatClock(totalSeconds)} for {portions} portion{portions === 1 ? "" : "s"}
            </p>
            <p className="rhc-tip">{method.tip}</p>
          </div>
        </div>

        <div className="rhc-bottom">
          <div className="rhc-stepper" aria-label="Portions">
            <button
              type="button"
              className="rhc-step"
              aria-label="One fewer portion"
              disabled={portions <= lower}
              onClick={() => changePortions(-1)}
            >
              −
            </button>
            <span className="rhc-stepper-label">Portions</span>
            <button
              type="button"
              className="rhc-step"
              aria-label="One more portion"
              disabled={portions >= upper}
              onClick={() => changePortions(1)}
            >
              +
            </button>
          </div>
          <button type="button" className="rhc-start" onClick={toggleTimer}>
            {buttonText}
          </button>
        </div>
        <p className="rhc-sr-only" role="status">{announcement}</p>
      </div>
    </section>
  );
}
