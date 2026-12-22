"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { Hero11 } from "./component";

const stageWidth = 640;
const stageHeight = 480;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => setScale(Math.max(0.1, element.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="hero-demo-stage absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const navItems = [
  { label: "Menu", href: "#menu" },
  { label: "Bread", href: "#bread" },
  { label: "Hours", href: "#hours" },
  { label: "Visit", href: "#visit" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  const keepInPreview = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLElement && event.target.closest("a")) event.preventDefault();
  };

  return (
    <div ref={rootRef} className="h-full w-full" onClickCapture={keepInPreview}>
      <Stage>
        <style>{`
          .hero-demo-stage section {
            height: 100%;
            min-height: 100% !important;
          }
          .hero-demo-stage section > div.relative {
            max-width: none !important;
            min-height: 100% !important;
            padding: 20px 28px !important;
          }
          .hero-demo-stage header {
            height: 52px !important;
          }
          .hero-demo-stage header > a {
            min-height: 44px !important;
            font-size: 28px !important;
          }
          .hero-demo-stage header div a {
            min-height: 44px !important;
            padding-inline: 18px !important;
            font-size: 18px !important;
          }
          .hero-demo-stage header button {
            width: 44px !important;
            height: 44px !important;
          }
          .hero-demo-stage section > div.relative > div:last-child {
            padding-top: 24px !important;
          }
          .hero-demo-stage h1 {
            font-size: 60px !important;
            line-height: 1.02 !important;
          }
          .hero-demo-stage h1 + p {
            margin-top: 14px !important;
            max-width: 390px !important;
            font-size: 26px !important;
            line-height: 1.3 !important;
          }
          .hero-demo-stage h1 + p + a {
            margin-top: 20px !important;
            min-height: 52px !important;
            padding-inline: 20px !important;
            font-size: 22px !important;
          }
          .hero-demo-stage h1 + p + a svg {
            width: 16px !important;
            height: 16px !important;
          }
        `}</style>
        {reduced !== null ? (
          <MotionConfig reducedMotion={reduced ? "user" : "never"} skipAnimations={reduced}>
            <Hero11
              brandName="Bakery"
              navItems={navItems}
              ctaText="Book"
              ctaHref="#booking"
              title={"Seasonal plates,\nmade with care."}
              description="Bread and seasonal plates."
              primaryText="See menu"
              primaryHref="#menu"
              backgroundImage="/library/samples/09.webp"
            />
          </MotionConfig>
        ) : null}
      </Stage>
    </div>
  );
}
