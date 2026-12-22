"use client";

import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useState } from "react";
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogImage,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "./component";

const steak = { src: "/library/samples/12.webp", alt: "Sliced steak with asparagus" };

export default function Demo() {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();

  return (
    <div ref={setFrame} className="@container flex h-full w-full items-center justify-center bg-paper pb-14 text-ink [contain:paint]">
      <MorphingDialog transition={{ duration: reduce ? 0 : 0.32, ease: "easeInOut" }}>
        <MorphingDialogTrigger className="shelf flex w-[79%] max-w-lg flex-col items-stretch text-left">
          <MorphingDialogImage {...steak} className="h-[30cqw] max-h-52 w-full rounded-t-card object-cover" />
          <span className="flex items-center justify-between px-[4cqw] py-[2cqw]">
            <span className="display text-[clamp(18px,6.4cqw,38px)]">Grilled steak</span>
            <ArrowUpRight className="size-[10cqw] max-h-14 max-w-14 rounded-full bg-plate p-[1.25cqw]" aria-hidden />
          </span>
        </MorphingDialogTrigger>
        <MorphingDialogContainer portalContainer={frame} className="pb-14">
          <MorphingDialogContent className="shelf relative flex h-[47cqw] max-h-80 w-[92%] max-w-2xl">
            <MorphingDialogImage {...steak} className="w-[37%] object-cover" />
            <div className="flex flex-col justify-end gap-[2cqw] p-[3cqw]">
              <MorphingDialogTitle className="display text-[clamp(17px,6cqw,36px)]">Grilled steak</MorphingDialogTitle>
              <MorphingDialogDescription className="text-[clamp(14px,4.7cqw,26px)] leading-tight text-steel">
                With asparagus and garlic butter.
              </MorphingDialogDescription>
              <span className="font-mono text-[clamp(15px,5cqw,28px)] leading-none font-semibold">$26</span>
            </div>
            <MorphingDialogClose className="top-[1.5cqw] right-[1.5cqw] grid size-[10cqw] max-h-12 max-w-12 cursor-pointer place-items-center rounded-full bg-plate focus-visible:-outline-offset-[3px]! [&_svg]:size-2/3" />
          </MorphingDialogContent>
        </MorphingDialogContainer>
      </MorphingDialog>
    </div>
  );
}
