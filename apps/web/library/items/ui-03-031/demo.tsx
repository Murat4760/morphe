"use client";

import { useEffect, useRef } from "react";
import TeamSelector, { type TeamMember } from "./component";

const guests: TeamMember[] = [
  { id: "guest-1", name: "Anna Shah" },
  { id: "guest-2", name: "Mark Reid" },
  { id: "guest-3", name: "Lena Park" },
  { id: "guest-4", name: "Omar Ali" },
  { id: "guest-5", name: "Iris Novak" },
  { id: "guest-6", name: "Theo Fox" },
  { id: "guest-7", name: "Maya Rao" },
  { id: "guest-8", name: "Sam Cole" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const userTouched = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced && !root?.closest("[data-preview-item]")) return undefined;
    const timer = window.setTimeout(() => {
      if (!userTouched.current) {
        root?.querySelector<HTMLButtonElement>('button[aria-label="Add a seat"]')?.click();
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full justify-center overflow-hidden bg-paper text-ink"
      onPointerDownCapture={() => {
        userTouched.current = true;
      }}
      onFocusCapture={() => {
        userTouched.current = true;
      }}
    >
      <div className="flex h-[calc(100%-56px)] w-full items-center justify-center px-[6cqw]">
        <div className="party-demo w-[78cqw]">
          <style>{`
            .party-demo > div > div { width: 100%; max-width: none; border-radius: 3cqw; padding: 2.7cqw; }
            .party-demo > div > div > span:first-child { font-size: 3.4cqw; font-weight: 600; line-height: 1.25; }
            .party-demo [aria-hidden="true"].mt-4 { height: 9cqw; margin-top: 1.8cqw; margin-bottom: 2.2cqw; }
            .party-demo .size-10 { width: 9cqw; height: 9cqw; font-size: max(10px, 2.8cqw); }
            .party-demo [aria-hidden="true"].mt-4 [class*="h-10"] { height: 9cqw; font-size: max(10px, 2.8cqw); }
            .party-demo button { width: max(44px, 8cqw); height: max(44px, 8cqw); border-radius: 1.6cqw; }
            .party-demo button svg { width: 3.7cqw; height: 3.7cqw; }
            .party-demo [role="spinbutton"] { min-width: 16cqw; gap: .8cqw; padding: .5cqw 1cqw; }
            .party-demo [role="spinbutton"] > span:first-child { height: 8cqw; font-size: 7cqw; line-height: 1; }
            .party-demo [role="spinbutton"] > span:last-child { font-size: 3cqw; line-height: 1; }
            .party-demo > div > div > p { margin-top: 1.8cqw; padding-top: 1.8cqw; font-size: 3.35cqw; line-height: 1.25; }
          `}</style>
          <TeamSelector
            members={guests}
            defaultValue={3}
            min={1}
            max={8}
            label="Table seats"
            pricePerSeat={10}
            currency="GBP"
            priceUnitLabel="a seat"
            totalLabel="total"
            totalAnnouncement="total"
          />
        </div>
      </div>
    </div>
  );
}
