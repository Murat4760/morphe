"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const WAVE_BAR_HEIGHTS = ["50%", "75%", "100%", "75%", "50%"] as const;

function Wave({ className, ...props }: React.ComponentProps<"span">) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const [reducedStandalone, setReducedStandalone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedStandalone(
        media.matches && !root.closest("[data-preview-item]")
      );
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <>
      <style>{`
        @keyframes loading-ui-wave {
          0%,
          100% {
            transform: scaleY(1);
          }

          50% {
            transform: scaleY(0.6);
          }
        }
      `}</style>
      <span
        ref={rootRef}
        role="status"
        className={cn("inline-flex items-center gap-[2.5%]", className)}
        {...props}
      >
        {WAVE_BAR_HEIGHTS.map((height, index) => (
          <span
            key={index}
            aria-hidden="true"
            className="inline-block rounded-full bg-current"
            style={{
              width: "12.5%",
              height: reducedStandalone ? "50%" : height,
              animationName: reducedStandalone ? "none" : "loading-ui-wave",
              animationDuration: "var(--duration, 1s)",
              animationTimingFunction: "ease-in-out",
              animationIterationCount: "infinite",
              animationDelay: `calc(var(--delay, 100ms) * ${index})`,
            }}
          />
        ))}
        <span className="sr-only">Loading</span>
      </span>
    </>
  );
}

export { Wave };
