"use client";

import { useEffect, useRef } from "react";
import { ScrollProgress } from "./component";

const courses = [
  ["First plate", "Warm flatbread, whipped butter and pickled cucumber."],
  ["From the fire", "Sea bass with lemon, tomato and green herbs."],
  ["Garden", "Charred cabbage, brown butter and toasted seeds."],
  ["Main", "Slow lamb shoulder with garlic rice and bitter leaves."],
  ["Sweet", "Baked milk pudding with poached quince."],
  ["Drinks", "Sour cherry soda, light wines and black tea."],
];

export default function Demo() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const maxScroll = () => Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    if (reduced && !scroller.closest("[data-preview-item]")) {
      return undefined;
    }
    let raf = 0;
    const started = performance.now();
    const drive = (now: number) => {
      const progress = Math.min(1, (now - started) / 4800);
      scroller.scrollTop = maxScroll() * (0.04 + progress * 0.68);
      if (progress < 1) raf = requestAnimationFrame(drive);
    };
    raf = requestAnimationFrame(drive);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-[5cqw] top-[4cqw] flex h-[51cqw] flex-col overflow-hidden rounded-[3cqw] border border-rail bg-white">
        <div className="relative h-[1.2cqw] shrink-0 bg-rail">
          <ScrollProgress containerRef={scrollerRef} className="absolute inset-x-0 top-0 h-full bg-plate" />
        </div>
        <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto px-[4cqw] pb-[12cqw] pt-[3cqw]">
          {courses.map(([title, text]) => (
            <section key={title} className="mb-[3cqw] border-b border-rail pb-[3cqw] last:border-b-0">
              <h2 className="font-mono text-[3.5cqw] font-semibold uppercase tracking-wide text-steel">{title}</h2>
              <p className="mt-[1cqw] text-[4.2cqw] font-semibold leading-snug">{text}</p>
            </section>
          ))}
        </div>
      </div>
      <img
        src="/library/samples/02.webp"
        alt="Baked fish with lemon and tomato"
        className="absolute inset-x-[5cqw] top-[57cqw] h-[16cqw] w-[90cqw] rounded-[3cqw] border border-rail object-cover"
      />
    </div>
  );
}
