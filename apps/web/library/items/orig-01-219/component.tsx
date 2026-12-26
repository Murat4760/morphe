"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import "./limited-menu-notice.css";

type LimitedMenuNoticeProps = {
  reason: string;
  available: string[];
  paused: string[];
  returnWhen?: string;
  title?: string;
  autoFold?: boolean;
  className?: string;
};

export default function LimitedMenuNotice({
  reason,
  available,
  paused,
  returnWhen,
  title = "Limited menu",
  autoFold = true,
  className = "",
}: LimitedMenuNoticeProps) {
  const rootRef = useRef<HTMLElement>(null);
  const interacted = useRef(false);
  const baseId = useId().replace(/:/g, "");
  const panelId = `${baseId}-paused`;
  const titleId = `${baseId}-title`;
  const [open, setOpen] = useState(true);
  const [reducedStandalone, setReducedStandalone] = useState<boolean | null>(null);

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const reduced = Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]"));
      setReducedStandalone(reduced);
      if (reduced) setOpen(false);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!autoFold || reducedStandalone !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setOpen(false);
    }, 760);
    return () => window.clearTimeout(timer);
  }, [autoFold, reducedStandalone]);

  const expectation = returnWhen ? `Full menu expected back ${returnWhen}.` : "Full menu expected back today.";
  const toggle = () => {
    interacted.current = true;
    setOpen((value) => !value);
  };

  return (
    <section ref={rootRef} className={`lmn ${className}`.trim()} aria-labelledby={titleId}>
      <div className="lmn-card">
        <div className="lmn-head">
          <div className="lmn-heading">
            <p className="lmn-kicker">Service notice</p>
            <h2 className="lmn-title" id={titleId}>{title}</h2>
          </div>
          <span className="lmn-state">Limited</span>
        </div>

        <p className="lmn-reason">{reason}</p>
        <p className="lmn-return">{expectation}</p>

        <div className="lmn-available">
          <h3>Still being served</h3>
          <ul>
            {available.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          className="lmn-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          <span>{open ? "Fold away paused dishes" : "Show paused dishes"}</span>
          <span className="lmn-toggle-mark" aria-hidden="true">{open ? "−" : "+"}</span>
        </button>

        <div className="lmn-fold-region" data-open={open ? "true" : "false"} aria-hidden={!open} inert={!open}>
          <div className="lmn-fold" id={panelId}>
            <h3>Paused for now</h3>
            <ul>
              {paused.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
