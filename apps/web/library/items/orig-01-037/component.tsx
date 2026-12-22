"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import "./storyboard-strip.css";

export type StoryboardPanel = {
  id: string;
  title: string;
  action: string;
  duration: number;
  src: string;
  alt: string;
};

type StoryboardStripProps = {
  panels: StoryboardPanel[];
  title?: string;
  autoDemo?: boolean;
  className?: string;
};

function formatClock(seconds: number) {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / 60);
  return `${minutes}:${String(whole % 60).padStart(2, "0")}`;
}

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

export default function StoryboardStrip({
  panels,
  title = "Promo storyboard",
  autoDemo = false,
  className = "",
}: StoryboardStripProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef(new Map<string, HTMLLIElement>());
  const firstRectsRef = useRef(new Map<string, DOMRect>());
  const animationsRef = useRef(new Set<Animation>());
  const interruptedRef = useRef(false);
  const scrollTargetRef = useRef<string | null>(null);
  const motionEnabled = usePreviewAwareMotion(rootRef);
  const headingId = useId();
  const panelMap = useMemo(() => new Map(panels.map((panel) => [panel.id, panel])), [panels]);
  const [order, setOrder] = useState(() => panels.map((panel) => panel.id));
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    setOrder((current) => {
      const next = panels.map((panel) => panel.id);
      return current.length === next.length && current.every((id, index) => id === next[index]) ? current : next;
    });
  }, [panels]);

  const totalSeconds = useMemo(
    () => order.reduce((total, id) => total + Math.max(0, panelMap.get(id)?.duration ?? 0), 0),
    [order, panelMap],
  );

  const startTimes = useMemo(() => {
    const starts = new Map<string, number>();
    let at = 0;
    for (const id of order) {
      starts.set(id, at);
      at += Math.max(0, panelMap.get(id)?.duration ?? 0);
    }
    return starts;
  }, [order, panelMap]);

  const cancelAnimations = useCallback(() => {
    for (const animation of animationsRef.current) animation.cancel();
    animationsRef.current.clear();
  }, []);

  useEffect(() => cancelAnimations, [cancelAnimations]);

  const capturePositions = useCallback(() => {
    const positions = new Map<string, DOMRect>();
    for (const id of order) {
      const element = panelRefs.current.get(id);
      if (element) positions.set(id, element.getBoundingClientRect());
    }
    return positions;
  }, [order]);

  const movePanel = useCallback(
    (id: string, direction: -1 | 1) => {
      const index = order.indexOf(id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= order.length) return;

      firstRectsRef.current = capturePositions();
      cancelAnimations();
      const next = [...order];
      const [moved] = next.splice(index, 1);
      next.splice(nextIndex, 0, moved);
      setOrder(next);
      scrollTargetRef.current = id;

      const panel = panelMap.get(id);
      if (panel) {
        const start = next.slice(0, nextIndex).reduce((total, panelId) => total + Math.max(0, panelMap.get(panelId)?.duration ?? 0), 0);
        const place = direction < 0 ? "earlier" : "later";
        setAnnouncement(
          `${panel.title} moved ${place}. It now starts at ${formatClock(start)}. Total length is ${totalSeconds} seconds.`,
        );
      }
    },
    [cancelAnimations, capturePositions, order, panelMap, totalSeconds],
  );

  const movePanelRef = useRef(movePanel);
  useEffect(() => {
    movePanelRef.current = movePanel;
  }, [movePanel]);

  useEffect(() => {
    if (!autoDemo || motionEnabled !== true || panels.length < 2) return undefined;
    interruptedRef.current = false;
    const timer = window.setTimeout(() => {
      if (!interruptedRef.current) movePanelRef.current(panels[1].id, -1);
    }, 680);
    return () => window.clearTimeout(timer);
  }, [autoDemo, motionEnabled, panels]);

  useLayoutEffect(() => {
    const firstRects = firstRectsRef.current;
    firstRectsRef.current = new Map();
    if (firstRects.size && motionEnabled === true) {
      for (const id of order) {
        const element = panelRefs.current.get(id);
        const first = firstRects.get(id);
        if (!element || !first) continue;
        const last = element.getBoundingClientRect();
        const dx = first.left - last.left;
        const dy = first.top - last.top;
        if (!dx && !dy) continue;
        const animation = element.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: "translate(0px, 0px)" },
          ],
          { duration: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        );
        animationsRef.current.add(animation);
        animation.finished
          .then(() => animationsRef.current.delete(animation))
          .catch(() => animationsRef.current.delete(animation));
      }
    }

    const targetId = scrollTargetRef.current;
    if (!targetId) return undefined;
    scrollTargetRef.current = null;
    const timer = window.setTimeout(() => {
      const strip = stripRef.current;
      const target = panelRefs.current.get(targetId);
      if (!strip || !target) return;
      const max = Math.max(0, strip.scrollWidth - strip.clientWidth);
      strip.scrollTo({ left: Math.min(max, Math.max(0, target.offsetLeft)), behavior: "auto" });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [order, motionEnabled]);

  const interruptAuto = useCallback(() => {
    interruptedRef.current = true;
  }, []);

  const onStripKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const strip = stripRef.current;
    if (!strip) return;
    const behavior: ScrollBehavior = motionEnabled === true ? "smooth" : "auto";
    const step = Math.max(1, strip.clientWidth * 0.72);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      strip.scrollBy({ left: step, behavior });
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      strip.scrollBy({ left: -step, behavior });
    } else if (event.key === "Home") {
      event.preventDefault();
      strip.scrollTo({ left: 0, behavior });
    } else if (event.key === "End") {
      event.preventDefault();
      strip.scrollTo({ left: strip.scrollWidth, behavior });
    }
  };

  return (
    <section
      ref={rootRef}
      className={`sbs-root ${className}`.trim()}
      data-motion={motionEnabled === true ? "on" : "off"}
      aria-labelledby={headingId}
      onPointerDown={interruptAuto}
      onKeyDown={interruptAuto}
    >
      <div className="sbs-card">
        <header className="sbs-head">
          <div className="sbs-heading">
            <p className="sbs-kicker">Planned promo</p>
            <h2 className="sbs-title" id={headingId}>{title}</h2>
          </div>
          <p className="sbs-total" aria-label={`Total length ${totalSeconds} seconds`}>
            <span>Total</span>
            <strong>{totalSeconds} s</strong>
          </p>
        </header>

        <div
          ref={stripRef}
          className="sbs-strip"
          tabIndex={0}
          aria-label="Storyboard panels. Use left and right arrows to scroll."
          onKeyDown={onStripKeyDown}
        >
          <ol className="sbs-list">
            {order.map((id, index) => {
              const panel = panelMap.get(id);
              if (!panel) return null;
              const start = startTimes.get(id) ?? 0;
              return (
                <li
                  key={id}
                  ref={(element) => {
                    if (element) panelRefs.current.set(id, element);
                    else panelRefs.current.delete(id);
                  }}
                  className="sbs-panel"
                >
                  <img className="sbs-image" src={panel.src} alt={panel.alt} width={1200} height={900} draggable={false} />
                  <div className="sbs-panel-body">
                    <div className="sbs-panel-copy">
                      <h3>{panel.title}</h3>
                      <p>{panel.action}</p>
                    </div>
                    <p className="sbs-panel-time">
                      <span>{formatClock(start)}</span>
                      <span>{panel.duration} s</span>
                    </p>
                    <div className="sbs-controls" aria-label={`Order controls for ${panel.title}`}>
                      <button
                        type="button"
                        className="sbs-move"
                        disabled={index === 0}
                        aria-label={`Move ${panel.title} earlier`}
                        onClick={() => movePanel(id, -1)}
                      >
                        Earlier
                      </button>
                      <button
                        type="button"
                        className="sbs-move"
                        disabled={index === order.length - 1}
                        aria-label={`Move ${panel.title} later`}
                        onClick={() => movePanel(id, 1)}
                      >
                        Later
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <p className="sbs-help">Scroll the strip. Buttons change the running order.</p>
      </div>
      <p className="sbs-sr-only" role="status">{announcement}</p>
    </section>
  );
}
