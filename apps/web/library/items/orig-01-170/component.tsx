"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import "./put-it-right-promise.css";

type CaseIcon = "dish" | "wait" | "bill";

export type PromiseCase = {
  id: string;
  label: string;
  icon: CaseIcon;
  title: string;
  tell: string;
  happens: string;
  fast: string;
};

export type PutItRightPromiseProps = {
  cases?: PromiseCase[];
  autoDemo?: boolean;
  className?: string;
};

const defaultCases: PromiseCase[] = [
  {
    id: "dish",
    label: "Dish",
    icon: "dish",
    title: "The dish is wrong",
    tell: "Your server",
    happens: "We replace it or remove it from the bill.",
    fast: "2 min to start",
  },
  {
    id: "wait",
    label: "Wait",
    icon: "wait",
    title: "The wait is long",
    tell: "The host",
    happens: "We check the kitchen and update you.",
    fast: "5 min update",
  },
  {
    id: "bill",
    label: "Bill",
    icon: "bill",
    title: "The bill is wrong",
    tell: "Whoever brings it",
    happens: "We correct it before you pay.",
    fast: "3 min check",
  },
];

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

function PromiseIcon({ icon }: { icon: CaseIcon }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (icon === "dish") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
        <path d="M4.5 15.5h15" />
        <path d="M6.5 15.5a5.5 5.5 0 0 1 11 0" />
        <path d="M12 10V8" />
        <path d="M3.5 18.5h17" />
      </svg>
    );
  }
  if (icon === "wait") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 7.5V12l3 2.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
      <path d="M6.5 4h11v16l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-1 1.4V4Z" />
      <path d="M9 8.5h6" />
      <path d="M9 12h6" />
    </svg>
  );
}

export default function PutItRightPromise({
  cases = defaultCases,
  autoDemo = false,
  className = "",
}: PutItRightPromiseProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = usePreviewAwareMotion(rootRef);
  const interruptedRef = useRef(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId().replace(/:/g, "");
  const [selectedId, setSelectedId] = useState(cases[0]?.id ?? "");

  useEffect(() => {
    if (!autoDemo || motionAllowed === null || cases.length < 2) return undefined;
    if (interruptedRef.current) return undefined;
    if (motionAllowed === false) {
      setSelectedId(cases[0].id);
      return undefined;
    }

    interruptedRef.current = false;
    const timers = [
      window.setTimeout(() => !interruptedRef.current && setSelectedId(cases[Math.min(1, cases.length - 1)].id), 340),
      window.setTimeout(() => !interruptedRef.current && setSelectedId(cases[Math.min(2, cases.length - 1)].id), 800),
      window.setTimeout(() => !interruptedRef.current && setSelectedId(cases[0].id), 1300),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, cases, motionAllowed]);

  const selected = cases.find((item) => item.id === selectedId) ?? cases[0];
  const selectedIndex = Math.max(0, cases.findIndex((item) => item.id === selected?.id));

  const choose = (index: number, focus = false) => {
    const item = cases[index];
    if (!item) return;
    interruptedRef.current = true;
    setSelectedId(item.id);
    if (focus) tabRefs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!cases.length) return;
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (selectedIndex + 1) % cases.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (selectedIndex - 1 + cases.length) % cases.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = cases.length - 1;
    if (next === null) return;
    event.preventDefault();
    choose(next, true);
  };

  if (!selected) return null;

  return (
    <section
      ref={rootRef}
      className={`pir-root ${className}`.trim()}
      data-motion={motionAllowed === true ? "on" : "off"}
      aria-label="Put-it-right promise"
      onPointerDownCapture={() => {
        interruptedRef.current = true;
      }}
      onKeyDownCapture={() => {
        interruptedRef.current = true;
      }}
    >
      <div className="pir-card">
        <div className="pir-main">
          <div className="pir-tabs" role="tablist" aria-label="Problems the house will put right" onKeyDown={onKeyDown}>
            {cases.map((item, index) => {
              const active = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${item.id}`}
                  aria-selected={active}
                  aria-controls={active ? `${baseId}-panel-${item.id}` : undefined}
                  tabIndex={active ? 0 : -1}
                  className="pir-tab"
                  data-selected={active ? "true" : "false"}
                  onClick={() => choose(index)}
                >
                  <PromiseIcon icon={item.icon} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <article
            className="pir-panel"
            role="tabpanel"
            id={`${baseId}-panel-${selected.id}`}
            aria-labelledby={`${baseId}-tab-${selected.id}`}
          >
            <div className="pir-panel-inner" key={selected.id}>
              <header className="pir-panel-head">
                <p className="pir-kicker">Sample house policy</p>
                <h2 className="pir-title">{selected.title}</h2>
              </header>

              <dl className="pir-steps">
                <div className="pir-step">
                  <dt>Who to tell</dt>
                  <dd>{selected.tell}</dd>
                </div>
                <div className="pir-step">
                  <dt>What happens</dt>
                  <dd>{selected.happens}</dd>
                </div>
                <div className="pir-step pir-fast">
                  <dt>How fast</dt>
                  <dd>{selected.fast}</dd>
                </div>
              </dl>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
