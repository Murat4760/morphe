"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import ApertureReveal from "./component";

const stageWidth = 560;
const stageHeight = 420;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={outer}
      className="flex h-full w-full items-center justify-center overflow-hidden bg-paper text-ink"
    >
      <div className="shrink-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const scroller = sectionRef.current;
    if (!scroller) return undefined;
    let raf = 0;
    const start = performance.now();
    const ease = (value: number) =>
      value < 0.5 ? 4 * value * value * value : 1 - ((-2 * value + 2) ** 3) / 2;
    const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    const animate = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start - 450) / 3000));
      scroller.scrollTop = ease(progress) * max;
      if (progress < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .aperture[data-static] .aperture__headline { padding-block: 14px !important; font-size: clamp(1.4rem, 4.8cqw, 2.4rem) !important; }
          .aperture[data-static] .aperture__media { aspect-ratio: auto !important; height: 330px !important; min-height: 0 !important; max-height: none !important; }
          .aperture[data-static] .aperture__caption { background: linear-gradient(to top, rgb(10 12 14 / .68), rgb(10 12 14 / 0)); }
          .aperture:not([data-static]) .aperture__caption { bottom: 68px !important; }
        `}</style>
        <ApertureReveal ref={sectionRef} viewportHeight={stageHeight} length={2.5}>
          <ApertureReveal.Media>
            <img src="/library/samples/06.webp" alt="Dining room at night" decoding="async" />
          </ApertureReveal.Media>
          <ApertureReveal.Headline>
            <ApertureReveal.Lead>The dining room</ApertureReveal.Lead>
            <ApertureReveal.Opening />
            <ApertureReveal.Trail>after dark</ApertureReveal.Trail>
          </ApertureReveal.Headline>
          <ApertureReveal.Caption>
            <ApertureReveal.Text>
              Tables are lit low and the kitchen stays open late. Book ahead for Friday and
              Saturday evenings.
            </ApertureReveal.Text>
            <ApertureReveal.Action>
              <button type="button">Book a table</button>
            </ApertureReveal.Action>
          </ApertureReveal.Caption>
          <ApertureReveal.Hint>Scroll</ApertureReveal.Hint>
        </ApertureReveal>
      </Stage>
    </div>
  );
}
