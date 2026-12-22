"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import "./image-carousel.css";

interface ICarouselItem {
  id: number;
  title: string;
  image: string;
}
interface IImageCarouselProps {
  items: ICarouselItem[];
}

export default function ImageCarousel({ items: initialItems }: IImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(1);
  if (!initialItems.length) return null;
  const current = currentIndex % initialItems.length;
  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % initialItems.length);
  };
  const handlePrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + initialItems.length) % initialItems.length);
  };
  const visibleIndices = [
    (current - 1 + initialItems.length) % initialItems.length,
    current,
    (current + 1) % initialItems.length,
  ];

  const visibleItems = visibleIndices.map((index) => initialItems[index]);

  return (
    <div className="carousel-container @container relative size-full overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <button
        type="button"
        aria-label="Previous slide"
        onClick={handlePrev}
        className="navigation-item-left absolute left-[2%] top-[50%] z-20 flex size-[13cqw] translate-y-[-50%] cursor-pointer items-center justify-center rounded-md border-0 bg-muted/90 bg-clip-padding backdrop-blur-sm backdrop-filter"
      >
        <ChevronLeft className="size-3/5 text-foreground" />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={handleNext}
        className="navigation-item-right absolute right-[2%] top-[50%] z-20 flex size-[13cqw] translate-y-[-50%] cursor-pointer items-center justify-center rounded-md border-0 bg-muted/90 bg-clip-padding backdrop-blur-sm backdrop-filter"
      >
        <ChevronRight className="size-3/5 text-foreground" />
      </button>
      <span className="sr-only" aria-live="polite">{initialItems[current].title}</span>
      {visibleItems.map((item, index) => (
        <div
          key={initialItems.length < 3 ? `${item.id}-${index}` : item.id}
          aria-hidden="true"
          className={
            "absolute left-[50%] top-[15%] z-10 h-[70%] w-[27%] animate-fadeIn rounded-lg bg-muted motion-reduce:transition-none!"
          }
          style={{
            backgroundImage: `url(${item.image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            transform:
              index === 1
                ? "translateX(-50%) scale(1.1)"
                : index === 0
                  ? "translateX(-150%) rotate(-20deg)"
                  : "translateX(50%) rotate(20deg)",
            transition: "transform 0.5s ease, filter 0.5s ease",
            filter: index === 1 ? "none" : "blur(4px)",
            zIndex: index === 1 ? 3 : 1,
          }}
        ></div>
      ))}
    </div>
  );
}
