"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { HoverRevealCard } from "./component";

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

const media = (
  <img
    src="/library/samples/02.webp"
    width={1200}
    height={900}
    alt="Baked fish with lemon, tomato and herbs"
    className="object-cover"
    loading="eager"
    decoding="async"
  />
);

export default function Demo() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (reduced !== false) return;
    const timers = [
      window.setTimeout(() => setActive(true), 650),
      window.setTimeout(() => setActive(false), 3400),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container iris-demo h-full w-full overflow-hidden bg-ink text-paper">
      <style>{`
        .iris-demo .fd-ht { gap: 1.5cqw; }
        .iris-demo .fd-ht-meta { gap: 1cqw; padding-inline: 0; }
        .iris-demo .fd-ht-name { font-size: 4.5cqw; line-height: 1.12; letter-spacing: -0.02em; }
        .iris-demo .fd-ht-role { margin-top: 0.6cqw; font-size: 3.7cqw; line-height: 1.15; }
        .iris-demo .fd-ht-cap { margin-top: 0.5cqw; font-size: 2.9cqw; line-height: 1.1; }
      `}</style>
      {reduced === null ? null : (
        <div className="flex h-full w-full items-start justify-center px-[4cqw] pt-[0.5cqw] pb-[max(64px,22cqw)]">
          <HoverRevealCard
            effect="iris"
            media={media}
            name="Baked fish"
            role="Lemon herb"
            caption="01"
            accent="#f2c200"
            forceActive={active || reduced}
            className="iris-card"
            style={{ width: "32cqw", "--fd-ht-radius": "3.2cqw" } as CSSProperties}
          />
        </div>
      )}
    </div>
  );
}
