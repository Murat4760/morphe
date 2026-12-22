"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  HeroDitheringActions,
  HeroDitheringContainer,
  HeroDitheringContent,
  HeroDitheringDescription,
  HeroDitheringHeading,
  HeroDitheringRoot,
  HeroDitheringVisual,
} from "./component";

const stay = (event: MouseEvent<HTMLAnchorElement>) => event.preventDefault();

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState(1);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    // The dither grid is in pixels, so follow the card width instead of the window.
    const observer = new ResizeObserver(([entry]) => setUnit(Math.max(1, Math.round(entry.contentRect.width / 28) / 10)));
    observer.observe(root);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    // In the library preview the poster and its Play button cover reduced motion. A bare frame gets a still.
    const update = () => setStill(media.matches && !root.closest("[data-preview-item]"));
    update();
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);

  // The hero is built for a full page and switches layout by window width.
  // The important classes pin its desktop layout to the card instead.
  return (
    <div ref={rootRef} className="@container h-full w-full bg-paper text-ink">
      <HeroDitheringRoot
        srTitle="Our kitchen"
        title="Our kitchen"
        subtitle="Open fire"
        description="Wood oven plates and natural wine."
        showBadges={false}
        ctaProps={{
          label: "Book a table",
          href: "#",
          target: "_self",
          rel: undefined,
          onClick: stay,
          className: "justify-start! pb-0!",
          buttonClassName: "h-[10cqw] rounded-[2cqw] px-[4cqw] text-[5cqw]",
        }}
        desktopShaderProps={{
          width: "100%",
          height: "100%",
          colorBack: "#14181a",
          colorFront: "#f2c200",
          size: 1.5 * unit,
          speed: still ? 0 : 1,
        }}
      >
        <HeroDitheringContainer className="h-[55cqw] max-w-none! grid-cols-[1fr_40cqw]! items-center! gap-[4cqw]! p-[4cqw]!">
          <HeroDitheringContent className="gap-[2.5cqw]! px-0!">
            <HeroDitheringHeading className="pt-0! text-left!" headingClassName="display text-[7cqw]!" />
            <HeroDitheringDescription
              className="mx-0! max-w-none! pb-0! text-left!"
              descriptionClassName="text-[5cqw]! leading-[1.3]! text-steel!"
            />
            <HeroDitheringActions className="justify-start!" />
          </HeroDitheringContent>
          <HeroDitheringVisual className="block! h-[40cqw]!" />
        </HeroDitheringContainer>
      </HeroDitheringRoot>
    </div>
  );
}
