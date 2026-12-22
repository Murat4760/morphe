"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from "react";
import "./pickup-delay-notice.css";

export type PickupLoadLevel = "on-time" | "busy" | "very-busy";

type PickupDelayNoticeProps = {
  level: PickupLoadLevel;
  title?: string;
  phone?: string;
  updatedAt?: string;
  minutes?: number;
  reason?: string;
  className?: string;
};

type LevelDefinition = {
  label: string;
  minutes: number;
  reason: string;
  index: number;
};

const levels: Record<PickupLoadLevel, LevelDefinition> = {
  "on-time": {
    label: "On time",
    minutes: 15,
    reason: "The grill is clear and orders are leaving on schedule.",
    index: 0,
  },
  busy: {
    label: "Busy",
    minutes: 25,
    reason: "The grill queue is full, so dishes leave in small batches.",
    index: 1,
  },
  "very-busy": {
    label: "Very busy",
    minutes: 40,
    reason: "Several large orders are ahead of yours.",
    index: 2,
  },
};

const levelOrder: PickupLoadLevel[] = ["on-time", "busy", "very-busy"];

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setEnabled(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return enabled;
}

function LevelIcon({ level }: { level: PickupLoadLevel }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false" className={`pdn-icon pdn-icon-${level}`}>
      {level === "on-time" && (
        <g {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="m8.3 12.2 2.5 2.5 4.9-5.2" />
        </g>
      )}
      {level === "busy" && (
        <g {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7.5V12l3.2 2" />
        </g>
      )}
      {level === "very-busy" && (
        <g {...common}>
          <path d="M6 7.5h12" />
          <path d="M6 12h9" />
          <path d="M6 16.5h12" />
          <path d="m17.5 10 2 2-2 2" />
        </g>
      )}
    </svg>
  );
}

export default function PickupDelayNotice({
  level,
  title = "Pickup delay",
  phone = "020 7946 0018",
  updatedAt = "18:40",
  minutes,
  reason,
  className = "",
}: PickupDelayNoticeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionEnabled = usePreviewAwareMotion(rootRef);
  const headingId = useId();
  const definition = levels[level] ?? levels["on-time"];
  const shownMinutes = Math.max(0, Math.round(minutes ?? definition.minutes));
  const shownReason = reason?.trim() || definition.reason;
  const [announcement, setAnnouncement] = useState("");
  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    setAnnouncement(`Pickup estimate changed to about ${shownMinutes} minutes. ${definition.label}. ${shownReason}`);
  }, [level, shownMinutes, shownReason, definition.label]);

  const style = { "--pdn-index": definition.index } as CSSProperties;

  return (
    <section
      ref={rootRef}
      className={`pdn-root ${className}`.trim()}
      data-motion={motionEnabled === true ? "on" : "off"}
      aria-labelledby={headingId}
      style={style}
    >
      <div className="pdn-card">
        <header className="pdn-head">
          <div className="pdn-heading">
            <p className="pdn-kicker">Kitchen status</p>
            <h2 className="pdn-title" id={headingId}>{title}</h2>
          </div>
          <p className="pdn-updated">Updated {updatedAt}</p>
        </header>

        <div className="pdn-main">
          <div className="pdn-symbol" aria-hidden="true">
            <LevelIcon level={level} />
          </div>
          <div className="pdn-estimate" key={`${level}-${shownMinutes}`}>
            <p className="pdn-estimate-label">Pickup in about</p>
            <p className="pdn-minutes">
              <strong>{shownMinutes}</strong>
              <span>min</span>
            </p>
          </div>
          <p className="pdn-level">
            <span>Level</span>
            <strong>{definition.label}</strong>
          </p>
        </div>

        <p className="pdn-reason">{shownReason}</p>

        <div className="pdn-track" aria-label="Kitchen load levels">
          <span className="pdn-marker" aria-hidden="true" />
          <ol className="pdn-steps">
            {levelOrder.map((key) => {
              const step = levels[key];
              const active = key === level;
              return (
                <li key={key} className="pdn-step" data-active={active ? "true" : "false"}>
                  <span>{step.label}</span>
                  {active && <span className="pdn-current">now</span>}
                </li>
              );
            })}
          </ol>
        </div>

        <p className="pdn-foot">
          <span>Bring your code</span>
          <span>{phone}</span>
        </p>
      </div>
      <p className="pdn-sr-only" role="status">{announcement}</p>
    </section>
  );
}
