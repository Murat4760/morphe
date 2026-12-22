"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import StarReviewStack, { type StarReview } from "./component";

const stageWidth = 560;
const stageHeight = 308;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

const reviews: StarReview[] = [
  {
    rating: 4,
    title: "Fish cooked exactly right",
    body: "Lemon, herbs and a crisp edge. Worth booking for.",
    author: "Nora Halse",
    date: "3 weeks ago",
    verified: true,
  },
  {
    rating: 5,
    title: "Baklava worth saving room for",
    body: "Crisp layers, pistachio and not too sweet.",
    author: "Emir Karim",
    date: "2 months ago",
  },
];

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .star-review-demo ul { display: flex; flex-direction: column; gap: 10px; max-width: none; }
        .star-review-demo li { padding: 15px; border-radius: 10px; background: #ffffff; }
        .star-review-demo li + li { margin-top: 0; }
        .star-review-demo svg.size-4 { width: 20px; height: 20px; }
        .star-review-demo svg.size-3\.5 { width: 16px; height: 16px; }
        .star-review-demo li > div:first-child > span:last-child { font-size: 15px; line-height: 1; white-space: nowrap; }
        .star-review-demo li > p:nth-of-type(1) { margin-top: 7px; font-size: 23px; line-height: 1.1; }
        .star-review-demo li > p:nth-of-type(2) { margin-top: 4px; font-size: 18px; line-height: 1.2; }
        .star-review-demo li > p:nth-of-type(3) { margin-top: 6px; font-size: 15px; line-height: 1; white-space: nowrap; }
      `}</style>
      <div className="star-review-demo flex h-full items-center px-4">
        <div className="w-full">
          <StarReviewStack reviews={reviews} />
        </div>
      </div>
    </Stage>
  );
}
