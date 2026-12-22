import type * as React from "react";
import { cn } from "@/lib/utils";

type PulseDotProps = React.ComponentProps<"span"> & {
  label?: string;
};

function PulseDot({ className, label = "Loading", ...props }: PulseDotProps) {
  return (
    <>
      <style>{`
        @keyframes loading-ui-pulse-dot {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.8;
          }

          50% {
            transform: scale(1.5);
            opacity: 1;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .loading-ui-pulse-dot {
            animation-name: none !important;
          }

          [data-preview-item] .loading-ui-pulse-dot {
            animation-name: loading-ui-pulse-dot !important;
          }
        }
      `}</style>
      <span
        role="status"
        className={cn("loading-ui-pulse-dot inline-block rounded-full bg-current", className)}
        style={{
          animationName: "loading-ui-pulse-dot",
          animationDuration: "var(--duration, 1.2s)",
          animationTimingFunction: "ease-in-out",
          animationIterationCount: "infinite",
        }}
        {...props}
      >
        <span className="sr-only">{label}</span>
      </span>
    </>
  );
}

export { PulseDot };
