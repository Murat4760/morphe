"use client";

import { useEffect, useState } from "react";
import {
  MorphingPopover,
  MorphingPopoverContent,
  MorphingPopoverTrigger,
} from "./component";

export default function Demo() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce && !document.querySelector("[data-preview-item]")) return;
    const id = setInterval(() => setOpen((value) => !value), 2800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="@container relative flex h-full w-full items-center justify-center overflow-hidden bg-paper text-ink">
      <div className="relative flex h-full w-full items-center justify-center pb-[20%]">
        <MorphingPopover open={open} onOpenChange={setOpen} className="h-full w-full">
          <MorphingPopoverTrigger
            aria-label="Book a table"
            className="rounded-[1.4cqw] border-[0.35cqw] border-ink bg-ink px-[3.6cqw] py-[2.1cqw] text-[5cqw] font-semibold text-paper"
          >
            <span className={open ? "opacity-0" : "opacity-100"}>Book a table</span>
          </MorphingPopoverTrigger>
          <MorphingPopoverContent className="w-[64cqw] rounded-[2.4cqw] border-[0.25cqw] border-rail p-[3.4cqw] shadow-[0_2cqw_5cqw_rgba(20,24,26,0.18)]">
            <p className="font-mono text-[3.4cqw] font-semibold uppercase tracking-[0.08em] text-steel">
              Tonight&apos;s table
            </p>
            <p className="mt-[1.2cqw] text-[6cqw] font-semibold leading-tight">
              Friday, 19:30
            </p>
            <p className="mt-[1.2cqw] text-[4.4cqw] leading-snug text-steel">
              Table for two by the window. We hold it for fifteen minutes.
            </p>
          </MorphingPopoverContent>
        </MorphingPopover>
      </div>
    </div>
  );
}
