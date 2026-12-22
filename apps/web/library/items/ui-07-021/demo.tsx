"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import Hero23 from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="hero-quote-demo @container h-full w-full overflow-hidden bg-ink text-white">
      <style>{`
        .hero-quote-demo section,
        .hero-quote-demo section > div {
          height: 100%;
          min-height: 0 !important;
        }
        .hero-quote-demo section > div {
          padding: 0 !important;
        }
        .hero-quote-demo section::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background: linear-gradient(90deg, rgba(4,24,18,0.78), rgba(4,24,18,0.3) 58%, rgba(4,24,18,0.66));
        }
        .hero-quote-demo nav {
          position: absolute !important;
          top: 4cqw;
          left: 5cqw;
          right: 5cqw;
          width: auto !important;
          min-height: 6cqw !important;
        }
        .hero-quote-demo nav > a:first-child {
          min-height: 6cqw !important;
          font-size: 4.7cqw !important;
          line-height: 1 !important;
        }
        .hero-quote-demo nav > div {
          display: none !important;
        }
        .hero-quote-demo nav > a:last-child {
          min-height: 6.8cqw !important;
          padding-inline: 3cqw !important;
          font-size: 4cqw !important;
          line-height: 1 !important;
          border-radius: 1.2cqw !important;
        }
        .hero-quote-demo section > div > div {
          position: absolute;
          inset-inline-start: 5cqw;
          top: 12cqw;
          display: block !important;
          width: 54cqw;
          padding-top: 0 !important;
          margin-top: 0 !important;
        }
        .hero-quote-demo h1 {
          font-size: 8cqw !important;
          line-height: 0.92 !important;
        }
        .hero-quote-demo h1 + p {
          max-width: 51cqw !important;
          margin-top: 1.2cqw !important;
          font-size: 4cqw !important;
          line-height: 1.22 !important;
          color: rgba(255,255,255,0.78) !important;
        }
        .hero-quote-demo h1 + p + div {
          gap: 1.5cqw !important;
          margin-top: 1.7cqw !important;
        }
        .hero-quote-demo h1 + p + div a {
          min-height: 8cqw !important;
          padding-inline: 2.6cqw !important;
          font-size: 4cqw !important;
          line-height: 1 !important;
          border-radius: 1.4cqw !important;
        }
        .hero-quote-demo blockquote {
          right: 5cqw;
          bottom: 22cqw;
          left: auto !important;
          width: 38cqw;
          max-width: none !important;
          padding: 0 !important;
          font-size: 4cqw !important;
          line-height: 1.22 !important;
        }
        .hero-quote-demo blockquote footer {
          margin-top: 1.1cqw !important;
          font-size: 3.2cqw !important;
          line-height: 1.1 !important;
        }
        .hero-quote-demo section > div > a {
          display: none !important;
        }
      `}</style>
      {reduced !== null ? (
        <MotionConfig reducedMotion="user">
          <Hero23
            key={reduced ? "still" : "animated"}
            initialState={reduced ? "visible" : "hidden"}
            brandName="Our kitchen"
            navLinks={[
              { label: "Menu", href: "#menu" },
              { label: "Hours", href: "#hours" },
              { label: "Reviews", href: "#reviews" },
            ]}
            headingLine1="Dinner by"
            headingLine2Prefix="candle"
            headingHighlight="light."
            description="Seasonal plates, quiet service and a warm room."
            primaryCtaLabel="Book table"
            primaryCtaHref="#book"
            secondaryCtaLabel="Menu"
            secondaryCtaHref="#menu"
            topCtaLabel="Book"
            topCtaHref="#book"
            quote="“Calm room, bright fish, unrushed dinner.”"
            quoteAuthor="- AYLIN, REGULAR GUEST"
            scrollLabel="Hours below"
            backgroundImage="/library/samples/06.webp"
          />
        </MotionConfig>
      ) : null}
    </div>
  );
}
