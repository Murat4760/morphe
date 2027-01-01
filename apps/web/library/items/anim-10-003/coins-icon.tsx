/*
AnimateIcons: MIT License, copyright (c) 2025 Avijit Dey.
Lucide shapes: ISC License, copyright (c) 2026 Lucide Icons and Contributors.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
*/

"use client";

import { cn } from "@/lib/utils";
import { usePreviewReducedMotion } from "./use-preview-reduced-motion";
import type { Variants } from "motion/react";
import {
 LazyMotion,
 domMin,
 m,
 useAnimation,
} from "motion/react";
import {
 forwardRef,
 useCallback,
 useImperativeHandle,
 useRef,
 type HTMLAttributes,
} from "react";
export interface CoinsIconHandle {
 startAnimation: () => void;
 stopAnimation: () => void;
}

interface CoinsIconProps extends Omit<
 HTMLAttributes<HTMLDivElement>,
 | "color"
 | "onDrag"
 | "onDragStart"
 | "onDragEnd"
 | "onAnimationStart"
 | "onAnimationEnd"
 | "onAnimationIteration"
> {
 size?: number;
 duration?: number;
 isAnimated?: boolean;
 color?: string;
}

const CoinsIcon = forwardRef<CoinsIconHandle, CoinsIconProps>(
 (
  {
   onMouseEnter,
   onMouseLeave,
   onFocus,
   onBlur,
   className,
   size = 24,
   duration = 1,
   isAnimated = true,
   color,
   ...props
  },
  ref,
 ) => {
  const controls = useAnimation();
  const { containerRef, reduced } = usePreviewReducedMotion<HTMLDivElement>();
  const isControlled = useRef(false);

  useImperativeHandle(ref, () => {
   isControlled.current = true;
   return {
    startAnimation: () =>
     reduced ? controls.start("normal") : controls.start("animate"),
    stopAnimation: () => controls.start("normal"),
   };
  });

  const handleEnter = useCallback(
   (e: React.MouseEvent<HTMLDivElement>) => {
    if (isAnimated && !reduced && !isControlled.current) controls.start("animate");
    onMouseEnter?.(e);
   },
   [controls, reduced, isAnimated, onMouseEnter],
  );

  const handleFocus = useCallback(
   (e: React.FocusEvent<HTMLDivElement>) => {
    if (isAnimated && !reduced && !isControlled.current) controls.start("animate");
    onFocus?.(e);
   },
   [controls, reduced, isAnimated, onFocus],
  );

  const handleBlur = useCallback(
   (e: React.FocusEvent<HTMLDivElement>) => {
    if (!isControlled.current) controls.start("normal");
    onBlur?.(e);
   },
   [controls, onBlur],
  );

  const handleLeave = useCallback(
   (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isControlled.current) controls.start("normal");
    onMouseLeave?.(e);
   },
   [controls, onMouseLeave],
  );

  const flipVariants = (delay: number): Variants => ({
   normal: { scaleX: 1 },
   animate: {
    scaleX: [1, 0.2, 1.05, 1],
    transition: {
     duration: 0.55 * duration,
     ease: "easeInOut",
     times: [0, 0.4, 0.75, 1],
     delay: delay * duration,
    },
   },
  });

  return (
   <LazyMotion features={domMin} strict>
    <m.div
     ref={containerRef}
     className={cn("inline-flex items-center justify-center", className)}
     onMouseEnter={handleEnter}
     onMouseLeave={handleLeave}
     onFocus={handleFocus}
     onBlur={handleBlur}
     {...props}
     style={{ color, ...props.style }}
    >
     <m.svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      animate={controls}
      initial="normal"
     >
      <m.g
       variants={flipVariants(0.15)}
       style={{ transformBox: "view-box", originX: "8px", originY: "16px" }}
      >
       <path d="M13.744 17.736a6 6 0 1 1-7.48-7.48" />
       <path d="m6.134 14.768.866-.5 2 3.464" />
      </m.g>
      <m.g
       variants={flipVariants(0)}
       style={{ transformBox: "view-box", originX: "16px", originY: "8px" }}
      >
       <path d="M15 6h1v4" />
       <circle cx="16" cy="8" r="6" />
      </m.g>
     </m.svg>
    </m.div>
   </LazyMotion>
  );
 },
);

CoinsIcon.displayName = "CoinsIcon";
export { CoinsIcon };
