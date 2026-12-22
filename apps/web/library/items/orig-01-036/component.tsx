"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import "./supplier-trail.css";

export type SupplierStop = {
  id: string;
  type: string;
  km: number;
  days: number;
  detail: string;
};

export type SupplierTrailProps = {
  stops: SupplierStop[];
  title?: string;
  autoScroll?: boolean;
  className?: string;
};

function useMotionPermission(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export default function SupplierTrail({
  stops,
  title = "Producer to plate",
  autoScroll = false,
  className = "",
}: SupplierTrailProps) {
  const rootRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const motionAllowed = useMotionPermission(rootRef);
  const linked = motionAllowed !== false;
  const [progress, setProgress] = useState(0);

  const measure = () => {
    const node = scrollRef.current;
    if (!node || !linked) return;
    const range = Math.max(1, node.scrollHeight - node.clientHeight);
    setProgress(Math.min(1, Math.max(0, node.scrollTop / range)));
  };

  const stopAuto = () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    timeoutRef.current = null;
    frameRef.current = null;
  };

  useEffect(() => {
    if (!linked) {
      setProgress(1);
      return undefined;
    }
    measure();
    if (!autoScroll || motionAllowed !== true) return undefined;

    timeoutRef.current = window.setTimeout(() => {
      const node = scrollRef.current;
      if (!node) return;
      const range = Math.max(0, node.scrollHeight - node.clientHeight);
      const from = node.scrollTop;
      const to = range * 0.58;
      const started = performance.now();
      const duration = 1450;
      const tick = (now: number) => {
        const t = Math.min(1, (now - started) / duration);
        node.scrollTop = from + (to - from) * easeInOut(t);
        if (t < 1) frameRef.current = window.requestAnimationFrame(tick);
      };
      frameRef.current = window.requestAnimationFrame(tick);
    }, 520);

    return stopAuto;
    // The preview scroll runs once after mount and does not restart on measurement changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoScroll, linked, motionAllowed]);

  useEffect(() => stopAuto, []);

  if (!stops.length) return null;

  return (
    <section
      ref={rootRef}
      className={`spt ${className}`.trim()}
      data-motion={linked ? "linked" : "full"}
      aria-label={title}
      onKeyDownCapture={stopAuto}
      onPointerDownCapture={stopAuto}
    >
      <div className="spt-card">
        <div className="spt-head">
          <div>
            <span className="spt-kicker">This week's trail</span>
            <h2 className="spt-title">{title}</h2>
          </div>
          <span className="spt-count">{stops.length} stops</span>
        </div>

        <div className="spt-viewport">
          <div
            aria-label="Producer trail list"
            className="spt-scroll"
            onScroll={measure}
            ref={scrollRef}
            role="region"
            tabIndex={0}
          >
            <ol className="spt-list">
              {stops.map((stop) => (
              <li className="spt-stop" key={stop.id}>
                <span className="spt-node" aria-hidden="true" />
                <div className="spt-copy">
                  <div className="spt-row">
                    <h3>{stop.type}</h3>
                    <span>{stop.km} km</span>
                  </div>
                  <p>{stop.detail}</p>
                  <span className="spt-days">{stop.days === 1 ? "1 day" : `${stop.days} days`} to kitchen</span>
                </div>
              </li>
              ))}
            </ol>
          </div>
          <span className="spt-track" aria-hidden="true">
            <span
              className="spt-fill"
              style={{ transform: `scaleY(${linked ? progress : 1})` }}
            />
          </span>
        </div>

        <div className="spt-foot">
          <span>Scroll the list</span>
          <span>{Math.round((linked ? progress : 1) * 100)}% traced</span>
        </div>
      </div>
    </section>
  );
}
