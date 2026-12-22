"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SkewImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  /** Held in the same end state as hover, for controlled previews. */
  active?: boolean;
  wrapperClassName?: string;
};

export default function SkewImage({
  active = false,
  className,
  wrapperClassName,
  ...props
}: SkewImageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionless, setMotionless] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMotionless(
        query.matches && !rootRef.current?.closest("[data-preview-item]")
      );
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const moving = motionless === false;
  const slanted = moving && active;

  return (
    <div
      ref={rootRef}
      className={cn(
        "h-52 w-40 overflow-hidden rounded-xl transition-[clip-path,scale] duration-300 ease-in-out [clip-path:polygon(0_0,100%_0,100%_100%,0_100%)]",
        moving &&
          "hover:scale-95 hover:[clip-path:polygon(0_5%,100%_0,100%_95%,0%_100%)] hover:[&>img]:scale-125",
        slanted &&
          "scale-95 [clip-path:polygon(0_5%,100%_0,100%_95%,0%_100%)] [&>img]:scale-125",
        wrapperClassName
      )}
    >
      <img
        alt=""
        {...props}
        className={cn(
          "h-full w-full object-cover transition-transform delay-150 duration-300 ease-in-out",
          className
        )}
      />
    </div>
  );
}
