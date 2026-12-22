"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import "./clock-ring.css";

function ClockRing({ className, ...props }: React.ComponentProps<"span">) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const [reducedStandalone, setReducedStandalone] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedStandalone(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <span
      ref={rootRef}
      role="status"
      className={cn(
        "relative inline-block rounded-full border-2 border-current",
        reducedStandalone === false && "loading-ui-clock-ring--spin",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute top-0 left-1/2 bg-current"
        style={{
          width: "6.25%",
          height: "50%",
          transform: "translateX(-50%)",
        }}
      />
      <span className="sr-only">Loading</span>
    </span>
  );
}

export { ClockRing };
