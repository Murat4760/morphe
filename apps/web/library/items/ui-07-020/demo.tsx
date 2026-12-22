"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Hero21 from "./component";

const stageWidth = 640;
const stageHeight = 480;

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  if (reduced === null) return <div ref={rootRef} className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="hero-demo h-full w-full">
      <style>{`
        .hero-demo section,
        .hero-demo section > div:first-child {
          height: 100% !important;
          min-height: 100% !important;
        }
        .hero-demo section > div:first-child {
          padding: 12px 28px 0 !important;
        }
        .hero-demo nav {
          min-height: 36px !important;
        }
        .hero-demo nav button,
        .hero-demo nav > div.hidden {
          display: none !important;
        }
        .hero-demo nav a:first-child {
          font-size: 20px !important;
        }
        .hero-demo nav a:first-child > span:first-child {
          width: 28px !important;
          height: 28px !important;
        }
        .hero-demo nav a[href="#book"] {
          min-height: 38px !important;
          padding-inline: 16px !important;
          font-size: 15px !important;
        }
        .hero-demo h1 {
          max-width: 560px !important;
          font-size: 38px !important;
          line-height: .96 !important;
        }
        .hero-demo div.relative.z-10 {
          flex: none !important;
          padding-top: 16px !important;
          padding-bottom: 0 !important;
        }
        .hero-demo div.relative.z-10 p {
          margin-top: 8px !important;
          max-width: 360px !important;
          font-size: 18px !important;
          line-height: 1.22 !important;
          text-shadow: 0 1px 8px rgb(255 255 255 / 0.72) !important;
        }
        .hero-demo div.relative.z-10 a {
          margin-top: 6px !important;
          min-height: 32px !important;
          font-size: 15px !important;
        }
        .hero-demo a.absolute {
          bottom: 132px !important;
          left: 28px !important;
          width: 195px !important;
        }
        .hero-demo a.absolute img {
          height: 5rem !important;
        }
        .hero-demo a.absolute > span {
          min-height: 24px !important;
          margin-top: 5px !important;
          font-size: 15px !important;
        }
        .hero-demo p.absolute {
          right: 28px !important;
          bottom: 136px !important;
          max-width: 165px !important;
          color: #102a22 !important;
          font-size: 15px !important;
          line-height: 1.3 !important;
          text-shadow: 0 1px 8px rgb(255 255 255 / 0.7) !important;
        }
      `}</style>
      <MotionConfig reducedMotion={reduced ? "always" : "never"} skipAnimations={reduced}>
        <Stage>
          <Hero21
            brandName="Morphe"
            navLinks={[
              { label: "Menu", href: "#menu" },
              { label: "Hours", href: "#hours" },
              { label: "Bookings", href: "#book" },
              { label: "Contact", href: "#contact" },
            ]}
            headingLine1="Dinner beside"
            headingLine2="the wood fire"
            description="Seasonal plates and a short wine list."
            primaryCtaLabel="Book a table"
            primaryCtaHref="#book"
            loginLabel="Book"
            loginHref="#book"
            previewLabel="Tonight's menu"
            trustLabelLine1="Tuesday to Sunday"
            trustLabelLine2="17:00 to 23:00"
            backgroundImage="/library/samples/09.webp"
            previewImage="/library/samples/01.webp"
            previewImageAlt="A table of mezze, bread and stew"
          />
        </Stage>
      </MotionConfig>
    </div>
  );
}
