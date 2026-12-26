"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import "./page-minimap.css";

export type PageMinimapSection = {
  id: string;
  label: string;
  kicker?: string;
  text?: string;
  image?: string;
  alt?: string;
  ratio: number;
};

type SectionGeometry = {
  id: string;
  top: number;
  height: number;
};

type Geometry = {
  scrollHeight: number;
  clientHeight: number;
  trackHeight: number;
  sections: SectionGeometry[];
};

type PageMinimapProps = {
  sections?: PageMinimapSection[];
  autoDemo?: boolean;
  className?: string;
};

const defaultSections: PageMinimapSection[] = [
  { id: "menu", label: "Menu", kicker: "Today", text: "Seasonal plates and fresh bread.", ratio: 52 },
  { id: "hours", label: "Hours", kicker: "Plan", text: "Open 12:00-22:30.", ratio: 40 },
  { id: "booking", label: "Booking", kicker: "Tables", text: "Choose a time and tell us what you need.", ratio: 48 },
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function easeInOut(value: number) {
  return value < 0.5 ? 2 * value * value : 1 - ((-2 * value + 2) ** 2) / 2;
}

function sameGeometry(a: Geometry | null, b: Geometry) {
  if (!a) return false;
  if (Math.abs(a.scrollHeight - b.scrollHeight) > 0.5) return false;
  if (Math.abs(a.clientHeight - b.clientHeight) > 0.5) return false;
  if (Math.abs(a.trackHeight - b.trackHeight) > 0.5) return false;
  if (a.sections.length !== b.sections.length) return false;
  return a.sections.every((section, index) => {
    const next = b.sections[index];
    return section.id === next.id && Math.abs(section.top - next.top) < 0.5 && Math.abs(section.height - next.height) < 0.5;
  });
}

export default function PageMinimap({ sections = defaultSections, autoDemo = false, className = "" }: PageMinimapProps) {
  const reactId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  const reduced = useStandaloneReducedMotion(rootRef);
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const [scroll, setScroll] = useState({ top: 0, clientHeight: 1 });
  const [windowDragging, setWindowDragging] = useState(false);
  const frameRef = useRef<number | null>(null);
  const autoTimersRef = useRef<number[]>([]);
  const dragRef = useRef<{ pointerId: number; startY: number; startScrollTop: number } | null>(null);
  const userInterrupted = useRef(false);
  const sectionKey = useMemo(() => sections.map((section) => `${section.id}:${section.ratio}`).join("|"), [sections]);

  const updateScroll = useCallback(() => {
    const node = scrollerRef.current;
    if (!node) return;
    setScroll((current) => {
      const next = { top: node.scrollTop, clientHeight: Math.max(1, node.clientHeight) };
      return Math.abs(current.top - next.top) < 0.5 && Math.abs(current.clientHeight - next.clientHeight) < 0.5 ? current : next;
    });
  }, []);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track) return undefined;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const scrollerBox = scroller.getBoundingClientRect();
      const measured: Geometry = {
        scrollHeight: Math.max(1, scroller.scrollHeight),
        clientHeight: Math.max(1, scroller.clientHeight),
        trackHeight: Math.max(1, track.clientHeight),
        sections: sections.map((section) => {
          const node = sectionRefs.current.get(section.id);
          return {
            id: section.id,
            top: node ? node.getBoundingClientRect().top - scrollerBox.top + scroller.scrollTop : 0,
            height: Math.max(1, node?.offsetHeight ?? 1),
          };
        }),
      };
      setGeometry((current) => (sameGeometry(current, measured) ? current : measured));
      updateScroll();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    observer.observe(track);
    sectionRefs.current.forEach((node) => observer.observe(node));
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [sectionKey, sections, updateScroll]);

  const cancelFrame = useCallback(() => {
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
  }, []);

  const interruptAuto = useCallback(() => {
    userInterrupted.current = true;
    autoTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    autoTimersRef.current = [];
    cancelFrame();
  }, [cancelFrame]);

  useEffect(() => {
    return () => {
      autoTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      cancelFrame();
    };
  }, [cancelFrame]);

  const animateScrollTo = useCallback(
    (target: number, duration = 650) => {
      const node = scrollerRef.current;
      if (!node) return;
      cancelFrame();
      const range = Math.max(0, node.scrollHeight - node.clientHeight);
      const to = clamp(target, 0, range);
      if (reduced !== false || duration <= 0) {
        node.scrollTop = to;
        updateScroll();
        return;
      }
      const from = node.scrollTop;
      if (Math.abs(to - from) < 1) return;
      const started = performance.now();
      const tick = (now: number) => {
        const progress = clamp((now - started) / duration, 0, 1);
        node.scrollTop = from + (to - from) * easeInOut(progress);
        updateScroll();
        if (progress < 1) frameRef.current = window.requestAnimationFrame(tick);
        else frameRef.current = null;
      };
      frameRef.current = window.requestAnimationFrame(tick);
    },
    [cancelFrame, reduced, updateScroll],
  );

  useEffect(() => {
    if (!autoDemo || reduced !== false) return undefined;
    const start = (fraction: number, duration: number) => {
      if (userInterrupted.current) return;
      const node = scrollerRef.current;
      if (!node) return;
      animateScrollTo((node.scrollHeight - node.clientHeight) * fraction, duration);
    };
    autoTimersRef.current = [
      window.setTimeout(() => start(0.34, 920), 430),
      window.setTimeout(() => start(0.82, 1240), 2200),
    ];
    return () => {
      autoTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      autoTimersRef.current = [];
    };
  }, [animateScrollTo, autoDemo, reduced]);

  const scrollToSection = (id: string) => {
    const node = sectionRefs.current.get(id);
    const scroller = scrollerRef.current;
    if (!node || !scroller) return;
    const top = node.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    animateScrollTo(top, 560);
  };

  const scrollHeight = geometry?.scrollHeight ?? 1;
  const trackHeight = geometry?.trackHeight ?? 1;
  const clientHeight = geometry?.clientHeight ?? scroll.clientHeight;
  const windowHeight = clamp((clientHeight / scrollHeight) * trackHeight, 12, trackHeight);
  const windowTop = clamp((scroll.top / scrollHeight) * trackHeight, 0, Math.max(0, trackHeight - windowHeight));
  const scrollCentre = scroll.top + clientHeight / 2;
  const activeId = geometry?.sections.find((section) => scrollCentre >= section.top && scrollCentre <= section.top + section.height)?.id
    ?? geometry?.sections[0]?.id;

  const beginWindowDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const node = scrollerRef.current;
    if (!node || !geometry || node.scrollHeight <= node.clientHeight) return;
    userInterrupted.current = true;
    autoTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    autoTimersRef.current = [];
    cancelFrame();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startY: event.clientY, startScrollTop: node.scrollTop };
    setWindowDragging(true);
    event.preventDefault();
  };

  const moveWindowDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const node = scrollerRef.current;
    if (!drag || !node || event.pointerId !== drag.pointerId || !geometry) return;
    const trackRange = Math.max(1, trackHeight - windowHeight);
    const scrollRange = Math.max(0, node.scrollHeight - node.clientHeight);
    node.scrollTop = clamp(drag.startScrollTop + ((event.clientY - drag.startY) / trackRange) * scrollRange, 0, scrollRange);
    updateScroll();
  };

  const endWindowDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
    setWindowDragging(false);
  };

  const windowKeys = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const node = scrollerRef.current;
    if (!node) return;
    const range = Math.max(0, node.scrollHeight - node.clientHeight);
    const page = Math.max(40, node.clientHeight * 0.85);
    let target: number | null = null;
    if (event.key === "ArrowDown") target = node.scrollTop + 36;
    if (event.key === "ArrowUp") target = node.scrollTop - 36;
    if (event.key === "PageDown") target = node.scrollTop + page;
    if (event.key === "PageUp") target = node.scrollTop - page;
    if (event.key === "Home") target = 0;
    if (event.key === "End") target = range;
    if (target === null) return;
    event.preventDefault();
    userInterrupted.current = true;
    animateScrollTo(target, reduced === false ? 180 : 0);
  };

  return (
    <section
      ref={rootRef}
      className={`pm ${className}`.trim()}
      data-dragging={windowDragging || undefined}
      data-motion={reduced === false ? "full" : "reduced"}
      aria-label="Page minimap"
      onPointerDownCapture={interruptAuto}
      onWheelCapture={interruptAuto}
      onKeyDownCapture={interruptAuto}
    >
      <div className="pm-page">
        <div
          ref={scrollerRef}
          className="pm-scroller"
          role="region"
          aria-label="Restaurant page sections"
          tabIndex={0}
          onScroll={updateScroll}
        >
          <div className="pm-sections">
            {sections.map((section) => (
              <article
                key={section.id}
                ref={(node) => {
                  if (node) sectionRefs.current.set(section.id, node);
                  else sectionRefs.current.delete(section.id);
                }}
                className="pm-section"
                style={{ minHeight: `${section.ratio}cqw` }}
                aria-labelledby={`${reactId}-${section.id}`}
              >
                {section.image && (
                  <img className="pm-image" src={section.image} width="1200" height="900" loading="lazy" alt={section.alt ?? ""} />
                )}
                <div className="pm-section-copy">
                  {section.kicker && <span className="pm-kicker">{section.kicker}</span>}
                  <h2 id={`${reactId}-${section.id}`}>{section.label}</h2>
                  {section.text && <p>{section.text}</p>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
      <nav className="pm-map" aria-label="Section minimap">
        <div ref={trackRef} className="pm-track">
          {geometry?.sections.map((block) => {
            const section = sections.find((entry) => entry.id === block.id);
            if (!section) return null;
            const top = (block.top / scrollHeight) * trackHeight;
            const height = Math.max(5, (block.height / scrollHeight) * trackHeight);
            return (
              <button
                key={block.id}
                type="button"
                className="pm-block"
                data-active={activeId === block.id || undefined}
                style={{ top, height }}
                aria-label={`Go to ${section.label}`}
                onClick={() => scrollToSection(block.id)}
              >
                <span className="pm-block-mark" aria-hidden="true" />
                <span className="pm-label">{section.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            className="pm-window"
            style={{ top: windowTop, height: windowHeight }}
            aria-label="Visible part of the page. Drag or use arrow keys to scroll."
            onPointerDown={beginWindowDrag}
            onPointerMove={moveWindowDrag}
            onPointerUp={endWindowDrag}
            onPointerCancel={endWindowDrag}
            onKeyDown={windowKeys}
          >
            <span aria-hidden="true" />
          </button>
        </div>
      </nav>
    </section>
  );
}
