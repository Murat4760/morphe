"use client";

import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { usePreviewReducedMotion } from "./use-preview-reduced-motion";

type ImageKey = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";

type ScrollChoreographyImage =
  | string
  | {
      src: string;
      alt: string;
      caption?: string;
    };

interface ScrollChoreographyProps {
  className?: string;
  images: Record<ImageKey, ScrollChoreographyImage>;
}

type ReducedMotionRef = (node: HTMLDivElement | null) => void;

const fallbackAlts: Record<ImageKey, string> = {
  topLeft: "Top Left",
  topRight: "Top Right (Hero)",
  bottomLeft: "Bottom Left",
  bottomRight: "Bottom Right",
};

function normaliseImage(image: ScrollChoreographyImage, key: ImageKey) {
  if (typeof image === "string") return { src: image, alt: fallbackAlts[key], caption: undefined };
  return { src: image.src, alt: image.alt || fallbackAlts[key], caption: image.caption };
}

function normaliseImages(images: Record<ImageKey, ScrollChoreographyImage>) {
  return {
    topLeft: normaliseImage(images.topLeft, "topLeft"),
    topRight: normaliseImage(images.topRight, "topRight"),
    bottomLeft: normaliseImage(images.bottomLeft, "bottomLeft"),
    bottomRight: normaliseImage(images.bottomRight, "bottomRight"),
  };
}

type NormalisedImages = ReturnType<typeof normaliseImages>;

function ScrollChoreographyMotion({
  className,
  normalised,
  caption,
  motionRef,
}: {
  className?: string;
  normalised: NormalisedImages;
  caption: string;
  motionRef: ReducedMotionRef;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    container: containerRef,
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 400, // Higher stiffness for a slightly faster snap
    damping: 50,   // Play with damping to add a little bounce/jerk
    mass: 1.2,     // Adds a bit more weight to the movement
    restDelta: 0.001,
  });

  // Default positions relative to center
  const xLeft = -20;
  const xRight = 20;
  const yTop = -14;
  const yBottom = 14;

  // Phase 1: 0 - 0.3 (Diagonal movement)
  // Phase 2: 0.35 - 0.65 (Stack alignment to center)
  // Phase 3: 0.7 - 0.9 (Top Right expands to full screen)

  // Top Left -> moves to Bottom Left, then to Center
  const tlXNumber = useTransform(smoothProgress, [0, 0.3, 0.35, 0.65, 1], [xLeft, xLeft, xLeft, 0, 0]);
  const tlYNumber = useTransform(smoothProgress, [0, 0.3, 0.35, 0.65, 1], [yTop, yBottom, yBottom, 0, 0]);
  const tlX = useMotionTemplate`${tlXNumber}cqw`;
  const tlY = useMotionTemplate`${tlYNumber}cqh`;

  // Bottom Right -> moves to Top Right, then to Center
  const brXNumber = useTransform(smoothProgress, [0, 0.3, 0.35, 0.65, 1], [xRight, xRight, xRight, 0, 0]);
  const brYNumber = useTransform(smoothProgress, [0, 0.3, 0.35, 0.65, 1], [yBottom, yTop, yTop, 0, 0]);
  const brX = useMotionTemplate`${brXNumber}cqw`;
  const brY = useMotionTemplate`${brYNumber}cqh`;

  // Bottom Left -> stays, then moves to Center
  const blXNumber = useTransform(smoothProgress, [0, 0.3, 0.35, 0.65, 1], [xLeft, xLeft, xLeft, 0, 0]);
  const blYNumber = useTransform(smoothProgress, [0, 0.3, 0.35, 0.65, 1], [yBottom, yBottom, yBottom, 0, 0]);
  const blX = useMotionTemplate`${blXNumber}cqw`;
  const blY = useMotionTemplate`${blYNumber}cqh`;

  // Top Right -> stays, then moves to Center, then expands
  const trXNumber = useTransform(smoothProgress, [0, 0.3, 0.35, 0.65, 1], [xRight, xRight, xRight, 0, 0]);
  const trYNumber = useTransform(smoothProgress, [0, 0.3, 0.35, 0.65, 1], [yTop, yTop, yTop, 0, 0]);
  const trX = useMotionTemplate`${trXNumber}cqw`;
  const trY = useMotionTemplate`${trYNumber}cqh`;

  // Top Right (Hero) scaling/expansion properties
  const heroWidthNumber = useTransform(smoothProgress, [0.65, 0.7, 0.9, 1], [36, 36, 100, 100]);
  const heroHeightNumber = useTransform(smoothProgress, [0.65, 0.7, 0.9, 1], [24, 24, 100, 100]);
  const heroWidth = useMotionTemplate`${heroWidthNumber}cqw`;
  const heroHeight = useMotionTemplate`${heroHeightNumber}cqh`;

  // Opacity fading for images underneath the hero as it expands
  const underImagesOpacity = useTransform(smoothProgress, [0.75, 0.85], [1, 0]);
  const captionOpacity = useTransform(smoothProgress, [0.78, 0.9], [0, 1]);

  const baseImageClasses =
    "absolute left-1/2 top-1/2 w-[36cqw] h-[24cqh] overflow-hidden -translate-x-1/2 -translate-y-1/2 bg-muted shadow-2xl will-change-transform";

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        motionRef(node);
      }}
      tabIndex={0}
      data-scroll-choreography=""
      className={cn(
        "relative h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain bg-paper [container-type:size] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink",
        className,
      )}
    >
      <div ref={trackRef} className="relative h-[300cqh] w-full">
        <div className="sticky top-0 h-[100cqh] w-full overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">

            {/* Top Left Image */}
            <motion.div
              style={{ x: tlX, y: tlY, opacity: underImagesOpacity }}
              className={cn(baseImageClasses, "z-10")}
            >
              <img src={normalised.topLeft.src} alt={normalised.topLeft.alt} width="1200" height="900" className="h-full w-full object-cover" />
            </motion.div>

            {/* Bottom Right Image */}
            <motion.div
              style={{ x: brX, y: brY, opacity: underImagesOpacity }}
              className={cn(baseImageClasses, "z-20")}
            >
              <img src={normalised.bottomRight.src} alt={normalised.bottomRight.alt} width="1200" height="900" className="h-full w-full object-cover" />
            </motion.div>

            {/* Bottom Left Image */}
            <motion.div
              style={{ x: blX, y: blY, opacity: underImagesOpacity }}
              className={cn(baseImageClasses, "z-30")}
            >
              <img src={normalised.bottomLeft.src} alt={normalised.bottomLeft.alt} width="1200" height="900" className="h-full w-full object-cover" />
            </motion.div>

            {/* Top Right Image (Hero - expands at the end) */}
            <motion.div
              style={{
                x: trX,
                y: trY,
                width: heroWidth,
                height: heroHeight,
              }}
              className={cn(baseImageClasses, "z-40 origin-center bg-black/5")}
            >
              <img src={normalised.topRight.src} alt={normalised.topRight.alt} width="1200" height="900" className="h-full w-full object-cover" />
              <motion.div
                style={{ opacity: captionOpacity }}
                className="absolute left-[4cqw] top-[4cqh] max-w-[70cqw] rounded-md border border-rail bg-paper/95 px-[2.2cqw] py-[1.4cqw] text-ink"
              >
                <p className="display text-[5cqw] leading-none">{caption}</p>
                <p className="mt-[0.8cqw] text-[3.2cqw] leading-tight text-steel">Four frames from one dinner service</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ScrollChoreography({
  className,
  images,
}: ScrollChoreographyProps) {
  const { containerRef: motionRef, reduced } = usePreviewReducedMotion<HTMLDivElement>();
  const normalised = normaliseImages(images);
  const caption = normalised.topRight.caption ?? normalised.topRight.alt;

  if (reduced) {
    return (
      <div ref={motionRef} className={cn("relative h-full w-full overflow-hidden bg-paper text-ink [container-type:inline-size]", className)}>
        <div className="grid h-full grid-cols-[62%_38%]">
          <figure className="relative min-w-0">
            <img src={normalised.topRight.src} alt={normalised.topRight.alt} width="1200" height="900" className="h-full w-full object-cover" />
            <figcaption className="absolute left-[4cqw] top-[4cqw] max-w-[48cqw] rounded-md border border-rail bg-paper/95 px-[2cqw] py-[1.2cqw] text-[3.6cqw] font-semibold leading-tight text-ink">
              {caption}
            </figcaption>
          </figure>
          <ol className="flex min-w-0 flex-col justify-center gap-[2cqw] border-l border-rail bg-white p-[3cqw]">
            {(["topLeft", "topRight", "bottomLeft", "bottomRight"] as ImageKey[]).map((key) => (
              <li key={key} className="min-w-0">
                <p className="truncate text-[3.7cqw] font-semibold leading-tight">{normalised[key].caption ?? normalised[key].alt}</p>
                <p className="truncate text-[2.8cqw] leading-tight text-steel">{key === "topRight" ? "final photo" : "gallery photo"}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  return (
    <ScrollChoreographyMotion
      className={className}
      normalised={normalised}
      caption={caption}
      motionRef={motionRef}
    />
  );
}
