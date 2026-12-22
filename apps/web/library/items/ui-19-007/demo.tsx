"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Component from "./component";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [query, setQuery] = useState("sea bass");

  useEffect(() => {
    if (reduced !== false) return;
    const timers = [
      window.setTimeout(() => {
        setQuery("");
        rootRef.current?.querySelector("input")?.focus();
      }, 650),
      window.setTimeout(() => setQuery("sea bass"), 1350),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container dish-query-demo h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .dish-query-demo label { font-size: clamp(13px, 3.9cqw, 23px) !important; line-height: 1.1 !important; }
        .dish-query-demo input {
          height: max(44px, 10cqw) !important;
          padding-inline: max(12px, 3.2cqw) max(44px, 10cqw) !important;
          font-size: clamp(14px, 4.5cqw, 27px) !important;
          border-radius: max(8px, 2cqw) !important;
        }
        .dish-query-demo button { width: max(44px, 10cqw) !important; }
        .dish-query-demo button svg { width: max(16px, 4cqw); height: max(16px, 4cqw); }
      `}</style>
      {reduced === null ? null : (
        <div className="flex h-full w-full items-start justify-center px-[5cqw] pt-[1.5cqw] pb-[max(64px,22cqw)]">
          <div className="shelf flex w-full flex-col items-center px-[5cqw] py-[1.5cqw] text-center">
            <p className="display text-[clamp(20px,7cqw,42px)] leading-none">Find a dish</p>
            <Component
              className="mt-[2cqw] w-[80cqw] text-left"
              label="Dish query"
              name="dish-query"
              value={query}
              onValueChange={setQuery}
              placeholder="Try sea bass…"
            />
          </div>
        </div>
      )}
    </div>
  );
}
