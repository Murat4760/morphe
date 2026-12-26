"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from "react";

import "./house-milestones-rail.css";

export type HouseMilestone = {
  year: string | number;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
};

export type HouseMilestonesRailProps = {
  milestones: HouseMilestone[];
  label?: string;
  initialIndex?: number;
  autoDemo?: boolean;
  className?: string;
};

type NormalisedMilestone = {
  key: string;
  year: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
};

function usePreviewAwareReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(media.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function HouseMilestonesRail({
  milestones,
  label = "House milestones",
  initialIndex = 0,
  autoDemo = false,
  className = "",
}: HouseMilestonesRailProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const autoStopped = useRef(false);
  const scrollFrame = useRef(0);

  const entries = useMemo<NormalisedMilestone[]>(
    () =>
      milestones
        .filter((milestone) => milestone && milestone.image && milestone.title && milestone.text)
        .map((milestone, index) => ({
          key: `${milestone.year}-${index}`,
          year: String(milestone.year),
          title: milestone.title,
          text: milestone.text,
          image: milestone.image,
          imageAlt: milestone.imageAlt,
        })),
    [milestones],
  );
  const maxIndex = Math.max(0, entries.length - 1);
  const firstIndex = Math.min(Math.max(0, initialIndex), maxIndex);
  const firstMarkerX = useRef(`${firstIndex * 100}%`).current;
  const [activeIndex, setActiveIndex] = useState(firstIndex);
  const reduced = usePreviewAwareReducedMotion(rootRef);

  useEffect(() => {
    activeRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex > maxIndex) setActiveIndex(maxIndex);
  }, [activeIndex, maxIndex]);

  const scrollToIndex = useCallback(
    (index: number, animated = true) => {
      const track = trackRef.current;
      if (!track || !entries.length) return;
      const target = Math.min(Math.max(0, index), entries.length - 1);
      const step = Math.max(1, track.clientWidth);
      track.scrollTo({
        left: target * step,
        behavior: animated && !reduced ? "smooth" : "auto",
      });
    },
    [entries.length, reduced],
  );

  const syncFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || !entries.length) return;
    const step = Math.max(1, track.clientWidth);
    const limit = entries.length - 1;
    const position = Math.min(limit, Math.max(0, track.scrollLeft / step));
    meterRef.current?.style.setProperty("--hmr-marker-x", `${position * 100}%`);
    const nearest = Math.round(position);
    setActiveIndex((current) => (current === nearest ? current : nearest));
  }, [entries.length]);

  const handleScroll = useCallback(() => {
    if (scrollFrame.current) return;
    scrollFrame.current = window.requestAnimationFrame(() => {
      scrollFrame.current = 0;
      syncFromScroll();
    });
  }, [syncFromScroll]);

  const stopAutoDemo = useCallback(() => {
    autoStopped.current = true;
  }, []);

  useEffect(() => {
    scrollToIndex(firstIndex, false);
  }, [firstIndex, scrollToIndex]);

  useEffect(() => {
    if (!autoDemo || reduced || entries.length < 2 || autoStopped.current) return undefined;
    const timer = window.setTimeout(() => {
      if (autoStopped.current) return;
      const target = activeRef.current === 0 ? 1 : 0;
      scrollToIndex(target, true);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [autoDemo, entries.length, reduced, scrollToIndex]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    const observer = new ResizeObserver(() => {
      const step = Math.max(1, track.clientWidth);
      const left = activeRef.current * step;
      if (Math.abs(track.scrollLeft - left) > 1) track.scrollTo({ left, behavior: "auto" });
      syncFromScroll();
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [syncFromScroll]);

  useEffect(
    () => () => {
      if (scrollFrame.current) window.cancelAnimationFrame(scrollFrame.current);
    },
    [],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let target: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") target = Math.min(activeRef.current + 1, maxIndex);
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") target = Math.max(activeRef.current - 1, 0);
    if (event.key === "Home") target = 0;
    if (event.key === "End") target = maxIndex;
    if (target === null) return;
    event.preventDefault();
    stopAutoDemo();
    scrollToIndex(target, true);
  };

  if (!entries.length) {
    return (
      <section ref={rootRef} className={`hmr ${className}`.trim()} aria-label={label}>
        <p className="hmr-empty">No house milestones are listed.</p>
      </section>
    );
  }

  const active = entries[Math.min(activeIndex, maxIndex)];
  const meterStyle = { "--hmr-marker-x": firstMarkerX } as CSSProperties;

  return (
    <section ref={rootRef} className={`hmr ${className}`.trim()} aria-label={label}>
      <div className="hmr-panel">
        <div className="hmr-head">
          <p className="hmr-year" aria-live="polite" aria-atomic="true">
            <strong key={active.year}>{active.year}</strong>
          </p>
          <div className="hmr-heading">
            <div className="hmr-title-row">
              <h2>{label}</h2>
              <span>
                {String(activeIndex + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
              </span>
            </div>
            <div ref={meterRef} className="hmr-meter" style={meterStyle} aria-hidden="true">
              {entries.map((milestone) => (
                <span key={milestone.key} />
              ))}
              <span className="hmr-marker" style={{ width: `${100 / entries.length}%` }} />
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className="hmr-scroller"
          tabIndex={0}
          role="group"
          aria-label="Milestone rail. Use the left and right arrow keys to move between years."
          onKeyDown={handleKeyDown}
          onPointerDown={stopAutoDemo}
          onScroll={handleScroll}
          onWheel={stopAutoDemo}
        >
          <ol className="hmr-strip">
            {entries.map((milestone, index) => (
              <li className="hmr-slide" key={milestone.key} aria-current={index === activeIndex ? "true" : undefined}>
                <article className="hmr-card">
                  <div className="hmr-photo">
                    <img
                      src={milestone.image}
                      alt={milestone.imageAlt}
                      width="1200"
                      height="900"
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                      draggable={false}
                    />
                  </div>
                  <div className="hmr-copy">
                    <p>{milestone.year}</p>
                    <h3>{milestone.title}</h3>
                    <p>{milestone.text}</p>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
