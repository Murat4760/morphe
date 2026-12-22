"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import "./tilted-cover.css";

interface TiltedCoverProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "left" | "right";

  /**
   * The content to be displayed on the cover
   */
  cover?: ReactNode;

  /**
   * Determines if the cover should tilt with the background
   */
  tiltCover?: boolean;

  /**
   * The content to be displayed on the background
   */
  children?: ReactNode;

  /**
   * The image to be displayed on the cover. Takes precedence over `children`.
   */
  image?: React.ComponentPropsWithoutRef<"img">;

  /**
   * Open the cover without requiring hover. Useful for demonstrations.
   */
  open?: boolean;
}

export default function TiltedCover({
  children,
  direction = "left",
  tiltCover = true,
  cover,
  image,
  open = false,
  className,
  ...props
}: TiltedCoverProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [reducedStandalone, setReducedStandalone] = useState<boolean | null>(null);
  const tiltLeft = direction === "left";
  const factor = tiltLeft ? 1 : -1;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedStandalone(media.matches && !root.closest("[data-preview-item]"));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const stillOpen = reducedStandalone === true;
  const opened = open && !stillOpen;

  return (
    // The container has height and width set to the size of the content + padding.
    <div
      {...props}
      ref={rootRef}
      className={cn("flex h-64 w-52 items-center justify-center overflow-hidden", className)}
    >
      <div className="group/tilt relative h-52 w-40">
        {/* Background content */}
        <div
          className={cn(
            "border-box pointer-events-none relative h-full w-full overflow-hidden rounded-xl border bg-background duration-500 ease-slow group-hover/tilt:transform-none!",
            stillOpen ? "transition-none" : "transition-transform",
          )}
          style={{
            transform: opened || stillOpen
              ? undefined
              : `perspective(400px) rotateY(${factor * 20}deg) scale(0.85) translateX(${-factor * 20}%)`,
          }}
        >
          {children}
          <div className={cn(
            "absolute inset-0 h-full w-full group-hover/tilt:bg-transparent",
            {
              "bg-transparent": opened,
              "bg-muted-foreground/5": !opened && stillOpen,
              "bg-muted-foreground/10": !opened && !stillOpen,
            },
            stillOpen ? "transition-none" : "transition-colors",
          )} />
        </div>

        {/* Cover Content */}
        <div
          className={cn(
            "border-box pointer-events-none absolute inset-0 h-full w-full rounded-xl border-4 bg-card delay-75 duration-500 ease-slow group-hover/tilt:transform-none! group-hover/tilt:opacity-0",
            stillOpen ? "transition-none" : "transition-[transform,opacity,left]",
            {
              "group-hover/tilt:left-[200%]": tiltLeft,
              "group-hover/tilt:-left-[200%]": !tiltLeft,
              "left-[200%] opacity-0": opened && tiltLeft,
              "-left-[200%] opacity-0": opened && !tiltLeft,
              "left-[72%] opacity-40": stillOpen && tiltLeft,
              "-left-[72%] opacity-40": stillOpen && !tiltLeft,
            },
          )}
          style={{
            transform: !opened && !stillOpen && tiltCover ? `perspective(400px) rotateY(${factor * 20}deg)` : undefined,
          }}
        >
          <div className="h-full w-full overflow-hidden rounded-lg">
            {image ? (
              /* Use `next/image` and remove the line below. */
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src=""
                alt=""
                {...image}
                className={cn("h-full w-full rounded-lg object-cover", image?.className)}
              />
            ) : (
              cover
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
