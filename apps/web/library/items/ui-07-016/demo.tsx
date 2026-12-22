"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { MotionConfig } from "motion/react";
import { Beef, CakeSlice, Fish } from "lucide-react";
import { MorphingDiscoveryBar } from "./component";

function useStandaloneReducedMotion(ref: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const root = ref.current;
      setReduced(media.matches && !root?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [ref]);

  return reduced;
}

const categories = [
  {
    id: "fish",
    label: "Fish",
    icon: <Fish size={18} strokeWidth={2.4} aria-hidden="true" />,
    activeColor: "rgba(242, 192, 0, 0.32)",
    activeTextColor: "#14181a",
  },
  {
    id: "meat",
    label: "Meat",
    icon: <Beef size={18} strokeWidth={2.4} aria-hidden="true" />,
    activeColor: "rgba(242, 192, 0, 0.32)",
    activeTextColor: "#14181a",
  },
  {
    id: "sweet",
    label: "Sweet",
    icon: <CakeSlice size={18} strokeWidth={2.4} aria-hidden="true" />,
    activeColor: "rgba(242, 192, 0, 0.32)",
    activeTextColor: "#14181a",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (reduced !== false) return;
    const timers = [
      window.setTimeout(() => setSearching(true), 450),
      window.setTimeout(() => setQuery("sea"), 1050),
      window.setTimeout(() => {
        setSearching(false);
        setQuery("");
      }, 3400),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container discovery-demo h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .discovery-demo .theme-injected button { font-size: 4.1cqw; }
        .discovery-demo .theme-injected input { font-size: 4.4cqw; }
        .discovery-demo .theme-injected svg { width: 4.3cqw; height: 4.3cqw; min-width: 16px; min-height: 16px; }
      `}</style>
      {reduced === null ? null : (
        <MotionConfig reducedMotion={reduced ? "user" : "never"}>
          <div className="flex h-full w-full items-start justify-center px-[3cqw] pt-[0.5cqw] pb-[max(64px,22cqw)]">
            <section className="shelf w-full px-[2cqw] py-[1cqw]">
              <div className="flex items-center justify-between px-[1.5cqw]">
                <p id="dish-search-label" className="font-mono text-[clamp(13px,3.6cqw,21px)] leading-none font-semibold">Search dishes</p>
                <p className="font-mono text-[clamp(12px,3.2cqw,19px)] leading-none text-steel">18:00–23:00</p>
              </div>
              <MorphingDiscoveryBar
                categories={categories}
                searching={searching}
                onSearchingChange={setSearching}
                searchValue={query}
                onSearchValueChange={setQuery}
                searchPlaceholder="Search dishes…"
                searchLabel="Search dishes"
                searchLabelledBy="dish-search-label"
                inputName="dish-search"
              />
            </section>
          </div>
        </MotionConfig>
      )}
    </div>
  );
}
