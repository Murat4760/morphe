"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import StickyStory, { type StoryStep } from "./component";

const stageWidth = 560;
const stageHeight = 308;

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
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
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

const steps: StoryStep[] = [
  {
    title: "Mix the dough",
    body: "Flour, water, starter and salt come together into a rough, shaggy mass.",
  },
  {
    title: "Rest and fold",
    body: "The dough relaxes, then one gentle fold builds strength without knocking out air.",
  },
  {
    title: "Shape the loaf",
    body: "A tight round is sealed, dusted and rested seam-side up before baking.",
  },
  {
    title: "Bake until deep gold",
    body: "Steam lifts the crust first; the loaf finishes dark, crisp and hollow inside.",
  },
];

function MixVisual() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 220">
      <ellipse cx="160" cy="132" fill="none" stroke="#eef0ec" strokeWidth="14" rx="104" ry="36" />
      <path d="M64 132c8 42 42 66 96 66s88-24 96-66" fill="none" stroke="#eef0ec" strokeWidth="14" />
      <path d="M113 128c14-29 76-34 96 0-17 10-71 12-96 0Z" fill="#f2c200" />
      <circle cx="112" cy="76" fill="#f2c200" r="7" />
      <circle cx="157" cy="58" fill="#eef0ec" r="5" />
      <circle cx="207" cy="79" fill="#f2c200" r="6" />
    </svg>
  );
}

function FoldVisual() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 220">
      <path d="M78 133c0-49 35-84 84-84 52 0 84 34 84 84 0 42-34 66-84 66s-84-24-84-66Z" fill="#f2c200" />
      <path d="M100 119c30 18 88 18 124-6M116 82c24 28 67 39 111 29" fill="none" stroke="#14181a" strokeLinecap="round" strokeWidth="9" opacity="0.48" />
      <path d="M73 69c24-25 58-38 94-37" fill="none" stroke="#eef0ec" strokeLinecap="round" strokeWidth="9" />
    </svg>
  );
}

function ShapeVisual() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 220">
      <ellipse cx="160" cy="126" fill="#f2c200" rx="104" ry="62" />
      <path d="M86 105c43 24 102 27 151 5M105 145c34 12 76 12 111-2" fill="none" stroke="#14181a" strokeLinecap="round" strokeWidth="9" opacity="0.5" />
      <path d="M112 74c28-18 69-20 101-3" fill="none" stroke="#eef0ec" strokeLinecap="round" strokeWidth="9" />
    </svg>
  );
}

const visuals = [<MixVisual key="mix" />, <FoldVisual key="fold" />, <ShapeVisual key="shape" />, null];

function BreadMedia(active: number) {
  return (
    <div aria-hidden="true" className="bread-story-media">
      {steps.map((step, index) => (
        <div
          className={`bread-state${index === 3 ? " bread-final" : ""}`}
          data-on={index === active ? "" : undefined}
          key={step.title}
        >
          {visuals[index]}
        </div>
      ))}
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    let raf = 0;
    const start = performance.now();
    const ease = (value: number) =>
      value < 0.5 ? 4 * value * value * value : 1 - ((-2 * value + 2) ** 3) / 2;
    const secondStep = scroller.querySelectorAll(".fd-sst-step")[1];
    const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    let hold = max * 0.32;
    if (secondStep instanceof HTMLElement) {
      const stepRect = secondStep.getBoundingClientRect();
      const scrollerRect = scroller.getBoundingClientRect();
      hold = Math.min(
        max,
        Math.max(
          0,
          scroller.scrollTop +
            stepRect.top -
            scrollerRect.top +
            stepRect.height / 2 -
            scroller.clientHeight * 0.55 +
            8,
        ),
      );
    }
    const animate = (now: number) => {
      const elapsed = (now - start) / 1000;
      let position = 0;
      if (elapsed < 0.2) position = 0;
      else if (elapsed < 1.4) position = ease((elapsed - 0.2) / 1.2) * hold;
      else if (elapsed < 3.8) position = hold;
      else if (elapsed < 5.8) position = hold + ease((elapsed - 3.8) / 2) * (max - hold);
      else position = max;
      scroller.scrollTop = position;
      if (elapsed < 5.8) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .story-scroller { container-type: size; scrollbar-width: none; }
          .story-scroller::-webkit-scrollbar { display: none; }
          .bread-story { --fd-sst-accent: #f2c200; --fd-sst-bg: #eef0ec; --fd-sst-ink: #14181a; --fd-sst-muted: #5c666b; }
          .bread-story .fd-sst-grid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: 20px; padding-block: 0; padding-inline: 18px; }
          .bread-story .fd-sst-pin { height: 100cqh; padding-block: 12px; padding-inline: 0; justify-content: center; gap: 12px; }
          .bread-story .fd-sst-pin::after { content: none; }
          .bread-story .fd-sst-media { aspect-ratio: 1 / 1; max-height: 66cqh; border-radius: 22px; box-shadow: 0 18px 38px -24px rgba(20, 24, 26, 0.5), 0 0 0 1px rgba(20, 24, 26, 0.12); }
          .bread-story .fd-sst-text { padding-block: 12cqh 24cqh; padding-inline: 34px 0; }
          .bread-story .fd-sst-rail { inset-inline-start: 5px; top: 12cqh; bottom: 24cqh; }
          .bread-story .fd-sst-step { min-height: 92cqh; padding-top: 16cqh; }
          .bread-story .fd-sst-knot { top: 58px; }
          .bread-story .fd-sst-title { margin-bottom: 10px; font-size: 32px; line-height: 0.98; }
          .bread-story .fd-sst-body { max-width: 450px; font-size: 20px; line-height: 1.26; }
          .bread-story .fd-sst-step-count { margin-bottom: 8px; font-size: 16px; }
          .bread-story .fd-sst-dot { min-width: 32px; height: 24px; font-size: 13px; }
          .bread-story-media { position: absolute; inset: 0; background: #14181a; }
          .bread-state { position: absolute; inset: 0; display: grid; place-items: center; opacity: 0; transform: scale(0.94); transition-property: opacity, transform; transition-duration: 420ms; transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
          .bread-state[data-on] { opacity: 1; transform: none; }
          .bread-state svg { width: 72%; height: auto; }
          .bread-final { background-image: url("/library/samples/09.webp"); background-position: center; background-size: cover; }
          @media (prefers-reduced-motion: reduce) {
            .bread-state { transform: none; transition-duration: 120ms; }
          }
        `}</style>
        <div
          className="story-scroller h-full w-full overflow-y-auto"
          ref={scrollerRef}
        >
          <StickyStory
            className="bread-story"
            renderMedia={BreadMedia}
            scrollContainer={scrollerRef}
            steps={steps}
          />
        </div>
      </Stage>
    </div>
  );
}
