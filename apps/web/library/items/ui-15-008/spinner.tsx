import { Loader2Icon } from "lucide-react";
import type React from "react";
import { cn } from "@/lib/utils";

export function Spinner({
  className,
  ...props
}: React.ComponentProps<typeof Loader2Icon>): React.ReactElement {
  return (
    <>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .coss-button-spinner {
            animation-play-state: paused;
          }

          [data-preview-item] .coss-button-spinner {
            animation-play-state: running;
          }
        }
      `}</style>
      <Loader2Icon
        aria-label="Loading"
        className={cn("coss-button-spinner animate-spin", className)}
        role="status"
        {...props}
      />
    </>
  );
}
