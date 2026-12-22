"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import Hero6 from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden bg-ink text-paper">
      {reducedFrame !== null && (
        <MotionConfig reducedMotion={reducedFrame ? "user" : "never"}>
          <Hero6
            logoText="Dining"
            navItems={[
              { label: "Menu", href: "#" },
              { label: "Hours", href: "#" },
              { label: "Booking", href: "#" },
            ]}
            headerCtaText="Book"
            headerCtaHref="#"
            title="A quiet fire"
            titleAccent="Dinner tonight."
            description="Wood-fired dishes in a calm room."
            primaryCtaText="Book a table"
            primaryCtaHref="#"
            secondaryCtaText="See the menu"
            secondaryCtaHref="#"
            backgroundImage="/library/samples/06.webp"
            trustedTitle=""
            trustedBrands={[]}
          />
        </MotionConfig>
      )}
    </div>
  );
}
