"use client";

import { useEffect, useRef, useState } from "react";
import { BorderBeam } from "./component";

function StaticBeam() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] border-[3px] border-transparent">
      <div
        className="absolute left-[18%] top-[-3px] h-[3px] w-[26%] rounded-full"
        style={{ background: "linear-gradient(90deg, transparent, var(--color-plate), var(--color-steel), transparent)" }}
      />
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [standaloneReduced, setStandaloneReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStandaloneReduced(Boolean(reduced && root && !root.closest("[data-preview-item]")));
  }, []);

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      {standaloneReduced === null ? null : (
        <div className="relative mt-[5cqw] w-[82cqw] rounded-[4cqw] border border-rail bg-white p-[4cqw]">
          {standaloneReduced ? (
            <StaticBeam />
          ) : (
            <BorderBeam size={110} duration={6} delay={2.3} borderWidth={3} colorFrom="var(--color-plate)" colorTo="var(--color-steel)" />
          )}
          <div className="flex items-center justify-between gap-[3cqw]">
            <p className="font-mono text-[3.7cqw] font-semibold uppercase tracking-wide text-steel">Our kitchen</p>
            <p className="text-[3.7cqw] font-semibold">Menu</p>
          </div>
          <p className="display mt-[3cqw] max-w-[14ch] text-[6cqw] leading-none">Fire, bread and seasonal fish</p>
          <div className="mt-[4cqw] flex items-center justify-between gap-[3cqw]">
            <p className="max-w-[24ch] text-[4cqw] font-medium leading-snug text-steel">Dinner from six, Tuesday to Saturday.</p>
            <span className="rounded-full border-2 border-ink bg-ink px-[3.6cqw] py-[1.8cqw] text-[3.7cqw] font-semibold leading-none text-paper">Book</span>
          </div>
        </div>
      )}
    </div>
  );
}
