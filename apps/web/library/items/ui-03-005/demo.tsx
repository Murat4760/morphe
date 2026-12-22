"use client";

import { MorphicNavbar } from "./component";

const ITEMS = {
  "#menu": { name: "Menu" },
  "#hours": { name: "Hours" },
  "#story": { name: "Story" },
  "#book": { name: "Book" },
};

export default function Demo() {
  return (
    <div className="@container flex h-full w-full flex-col items-center overflow-hidden bg-paper text-ink">
      <p className="mt-[5cqw] font-mono text-[3.8cqw] font-semibold uppercase tracking-wide text-steel">Our kitchen</p>
      <p className="display mt-[1.2cqw] max-w-[18ch] text-center text-[6cqw] leading-none">Fire cooked, quietly plated</p>
      <div className="mt-[4cqw] flex w-full justify-center">
        <MorphicNavbar
          items={ITEMS}
          defaultPath="#hours"
          className="px-0 py-0 [&_a]:h-[min(2.25rem,9cqw)] [&_a]:rounded-[min(0.75rem,2.6cqw)] [&_a]:px-[min(1rem,3.2cqw)] [&_a]:text-[min(0.875rem,3.9cqw)]"
        />
      </div>
      <p className="mt-[3cqw] max-w-[32ch] text-center text-[3.7cqw] font-medium leading-snug text-steel">
        Drag across the bar to scrub the split, or press and choose a link.
      </p>
    </div>
  );
}
