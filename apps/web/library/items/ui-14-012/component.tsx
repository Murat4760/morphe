"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface RevealImageSource {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface RevealImageItem {
  text: string;
  images: [RevealImageSource, RevealImageSource];
}

interface RevealImageListProps {
  items: RevealImageItem[];
  title?: string;
  activeIndex?: number | null;
  onActiveChange?: (index: number | null) => void;
  reducedMotion?: boolean;
}

function usePreferredReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

interface RevealImageListItemProps extends RevealImageItem {
  active: boolean;
  pinned: boolean;
  reducedMotion: boolean;
  onHover: (active: boolean) => void;
  onToggle: () => void;
}

function RevealImageListItem({
  text,
  images,
  active,
  pinned,
  reducedMotion,
  onHover,
  onToggle,
}: RevealImageListItemProps) {
  const container = "pointer-events-none absolute right-[7cqw] top-1/2 z-40 h-[20cqw] w-[17cqw]";
  const effect = cn(
    "relative h-full w-full overflow-hidden rounded-md delay-100",
    reducedMotion ? "transition-none" : "transition-all duration-500",
    active ? "scale-100 opacity-100 shadow-lg" : "scale-0 opacity-0 shadow-none",
  );

  return (
    <button
      type="button"
      aria-pressed={pinned}
      className="group/reveal relative block h-[21cqw] min-h-11 w-full overflow-visible border-t border-rail text-left first:border-t-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      onClick={onToggle}
    >
      <span
        className={cn(
          "absolute left-0 top-1/2 max-w-[62%] -translate-y-1/2 text-[8cqw] font-semibold leading-none tracking-tight text-ink",
          reducedMotion ? "transition-none" : "transition-opacity duration-500",
          active ? "opacity-40" : "opacity-100",
        )}
      >
        {text}
      </span>
      <span className={cn(container, "-translate-y-1/2")}>
        <span className={effect}>
          <img
            alt={images[1].alt}
            src={images[1].src}
            width={images[1].width}
            height={images[1].height}
            className="h-full w-full object-cover"
          />
        </span>
      </span>
      <span className={cn(container, "-translate-y-1/2")}>
        <span
          className={cn(
            "block h-full w-full",
            reducedMotion ? "transition-none" : "transition-transform delay-150 duration-500",
            active ? "translate-x-[3.5cqw] translate-y-[2.5cqw] rotate-12" : "translate-x-0 translate-y-0 rotate-0",
          )}
        >
          <span className={cn(effect, reducedMotion ? "" : "duration-200")}>
            <img
              alt={images[0].alt}
              src={images[0].src}
              width={images[0].width}
              height={images[0].height}
              className="h-full w-full object-cover"
            />
          </span>
        </span>
      </span>
    </button>
  );
}

export default function RevealImageList({
  items,
  title = "Our services",
  activeIndex,
  onActiveChange,
  reducedMotion: reducedMotionProp,
}: RevealImageListProps) {
  const preferredReducedMotion = usePreferredReducedMotion();
  const reducedMotion = reducedMotionProp ?? preferredReducedMotion;
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);
  const currentIndex = hoverIndex ?? pinnedIndex ?? activeIndex ?? null;

  const setHover = (index: number, active: boolean) => {
    setHoverIndex(active ? index : null);
  };

  const toggle = (index: number) => {
    const next = pinnedIndex === index ? null : index;
    setPinnedIndex(next);
    onActiveChange?.(next);
  };

  return (
    <div className="@container flex w-full flex-col gap-[1cqw] px-[4cqw] py-[2cqw]">
      <h3 className="text-[5cqw] font-medium uppercase leading-none tracking-wide text-steel">
        {title}
      </h3>
      <div className="flex flex-col">
        {items.map((item, index) => (
          <RevealImageListItem
            key={item.text}
            text={item.text}
            images={item.images}
            active={currentIndex === index}
            pinned={pinnedIndex === index}
            reducedMotion={reducedMotion}
            onHover={(active) => setHover(index, active)}
            onToggle={() => toggle(index)}
          />
        ))}
      </div>
    </div>
  );
}
