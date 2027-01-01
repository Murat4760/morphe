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
export interface BadgePercentIconHandle {
 startAnimation: () => void;
 stopAnimation: () => void;
}

interface BadgePercentIconProps extends Omit<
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

const BadgePercentIcon = forwardRef<
 BadgePercentIconHandle,
 BadgePercentIconProps
>(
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

  const badgeVariants: Variants = {
   normal: { scale: 1 },
   animate: {
    scale: [1, 1.08, 0.97, 1],
    transition: {
     duration: 0.6 * duration,
     ease: "easeInOut",
     times: [0, 0.35, 0.7, 1],
    },
   },
  };

  const slashVariants: Variants = {
   normal: { strokeDashoffset: 0, opacity: 1 },
   animate: {
    strokeDashoffset: [9, 0],
    opacity: [0, 1],
    transition: {
     strokeDashoffset: { duration: 0.4 * duration, ease: "easeOut" },
     opacity: { duration: 0.3 * duration },
    },
   },
  };

  const dotVariants = (delay: number): Variants => ({
   normal: { scale: 1 },
   animate: {
    scale: [1, 1.7, 1],
    transition: {
     duration: 0.4 * duration,
     ease: "easeInOut",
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
      <m.path
       d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
       variants={badgeVariants}
       style={{ transformBox: "view-box", originX: "12px", originY: "12px" }}
      />
      <m.path
       d="m15 9-6 6"
       strokeDasharray="9"
       strokeDashoffset="0"
       variants={slashVariants}
      />
      <m.path
       d="M9 9h.01"
       variants={dotVariants(0.3)}
       style={{ transformBox: "view-box", originX: "9px", originY: "9px" }}
      />
      <m.path
       d="M15 15h.01"
       variants={dotVariants(0.4)}
       style={{ transformBox: "view-box", originX: "15px", originY: "15px" }}
      />
     </m.svg>
    </m.div>
   </LazyMotion>
  );
 },
);

BadgePercentIcon.displayName = "BadgePercentIcon";
export { BadgePercentIcon };

export { TicketPercentIcon } from "./ticket-percent-icon";
export { GiftIcon } from "./gift-icon";
export { TrophyIcon } from "./trophy-icon";
export { StarCheckIcon } from "./star-check-icon";
export { HeartHandshakeIcon } from "./heart-handshake-icon";
export { CoinsIcon } from "./coins-icon";
export { DiamondPercentIcon } from "./diamond-percent-icon";
