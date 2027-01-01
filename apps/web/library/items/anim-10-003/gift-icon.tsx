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
export interface GiftIconHandle {
 startAnimation: () => void;
 stopAnimation: () => void;
}

interface GiftIconProps extends Omit<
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

const GiftIcon = forwardRef<GiftIconHandle, GiftIconProps>(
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

  const lidVariants: Variants = {
   normal: { rotate: 0 },
   animate: {
    rotate: [0, -5.5, 1.5, 0],
    transition: {
     duration: 0.7 * duration,
     ease: "easeInOut",
     times: [0, 0.4, 0.75, 1],
    },
   },
  };

  const bowVariants: Variants = {
   normal: { scaleY: 1 },
   animate: {
    scaleY: [1, 0.92, 1, 1],
    transition: {
     duration: 0.7 * duration,
     ease: "easeInOut",
     times: [0, 0.4, 0.75, 1],
    },
   },
  };

  const ribbonVariants: Variants = {
   normal: { scaleY: 1 },
   animate: {
    scaleY: [1, 1.06, 1, 1],
    transition: {
     duration: 0.7 * duration,
     ease: "easeInOut",
     times: [0, 0.4, 0.75, 1],
    },
   },
  };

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
      <m.path
       d="M12 7v14"
       variants={ribbonVariants}
       style={{ transformBox: "view-box", originX: "12px", originY: "21px" }}
      />
      <path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
      <m.g
       variants={lidVariants}
       style={{ transformBox: "view-box", originX: "3px", originY: "11px" }}
      >
       <m.path
        d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5"
        variants={bowVariants}
        style={{ transformBox: "view-box", originX: "12px", originY: "7px" }}
       />
       <rect x="3" y="7" width="18" height="4" rx="1" />
      </m.g>
     </m.svg>
    </m.div>
   </LazyMotion>
  );
 },
);

GiftIcon.displayName = "GiftIcon";
export { GiftIcon };
