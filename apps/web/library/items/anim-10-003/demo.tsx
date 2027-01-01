"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  BadgePercentIcon,
  CoinsIcon,
  DiamondPercentIcon,
  GiftIcon,
  HeartHandshakeIcon,
  StarCheckIcon,
  TicketPercentIcon,
  TrophyIcon,
  type BadgePercentIconHandle,
} from "./component";

type Benefit = {
  id: string;
  words: string;
  Icon: typeof BadgePercentIcon;
};

const benefits: Benefit[] = [
  { id: "lunch", words: "Lunch club dishes carry a clear member price.", Icon: BadgePercentIcon },
  { id: "seats", words: "Tasting night seats open to members first.", Icon: TicketPercentIcon },
  { id: "birthday", words: "A birthday note can be added when you book.", Icon: GiftIcon },
  { id: "visits", words: "Visit milestones are marked on your club card.", Icon: TrophyIcon },
  { id: "notes", words: "Favourite dishes stay in your guest notes.", Icon: StarCheckIcon },
  { id: "kitchen", words: "Allergy notes are passed to the kitchen before service.", Icon: HeartHandshakeIcon },
  { id: "points", words: "Club points are counted after each paid visit.", Icon: CoinsIcon },
  { id: "seasonal", words: "Seasonal member plates are marked on the menu.", Icon: DiamondPercentIcon },
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const iconRefs = useRef<Record<string, BadgePercentIconHandle | null>>({});
  const interruptedRef = useRef(false);
  const [index, setIndex] = useState(0);
  const current = benefits[index];
  const ActiveIcon = current.Icon;

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timers = benefits.slice(1).map((_, step) =>
      window.setTimeout(() => {
        if (!interruptedRef.current) setIndex((step + 1) % benefits.length);
      }, 1050 * (step + 1)),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame]);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    let cancelled = false;
    const frame = window.requestAnimationFrame(() => {
      if (!cancelled) iconRefs.current[current.id]?.startAnimation();
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [current.id, reducedFrame]);

  const choose = (next: number) => {
    interruptedRef.current = true;
    setIndex((next + benefits.length) % benefits.length);
  };

  const animateCurrent = () => {
    iconRefs.current[current.id]?.startAnimation();
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper pb-[max(58px,18%)] text-ink">
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[3cqw]" aria-label="Table club notes">
        <div className="flex items-baseline justify-between gap-[2cqw]">
          <h2 className="display text-[clamp(1rem,5.8cqw,1.9rem)] leading-none">Table club</h2>
          <p className="shrink-0 text-[clamp(0.68rem,3cqw,0.95rem)] font-semibold leading-none text-steel">
            {index + 1} of {benefits.length}
          </p>
        </div>

        <button
          type="button"
          className="my-auto flex min-h-[clamp(44px,20cqw,8rem)] w-full items-center gap-[3cqw] rounded-[2.4cqw] border border-rail bg-paper px-[3cqw] py-[1.5cqw] text-left transition-colors duration-150 hover:border-ink focus-visible:border-ink"
          onClick={() => choose(index + 1)}
          onMouseEnter={animateCurrent}
          onFocus={animateCurrent}
        >
          <span className="flex size-[clamp(2.1rem,10cqw,4rem)] shrink-0 items-center justify-center rounded-full border border-rail bg-white">
            <ActiveIcon
              ref={(instance: BadgePercentIconHandle | null) => {
                iconRefs.current[current.id] = instance;
              }}
              aria-hidden="true"
              size={26}
              className="w-[70%] [&_svg]:h-auto [&_svg]:w-full"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[clamp(0.68rem,2.8cqw,0.9rem)] font-semibold leading-none text-steel">Club note</span>
            <span aria-live="polite" className="mt-[0.8cqw] block text-[clamp(0.82rem,3.7cqw,1.2rem)] font-bold leading-[1.13] text-pretty">
              {current.words}
            </span>
          </span>
        </button>

        <div className="mt-auto flex items-end justify-between gap-[2cqw] pt-[2cqw]">
          <div className="flex flex-wrap gap-[0.8cqw]" aria-hidden="true">
            {benefits.map((benefit, benefitIndex) => (
              <span
                key={benefit.id}
                className={`h-[1.2cqw] min-h-1 w-[4.5cqw] min-w-4 rounded-full ${benefitIndex === index ? "bg-ink" : benefitIndex < index ? "bg-steel" : "bg-rail"}`}
              />
            ))}
          </div>
          <p className="text-[clamp(0.65rem,2.7cqw,0.85rem)] font-semibold leading-none text-steel">Tap for the next note</p>
        </div>
      </section>
    </div>
  );
}
