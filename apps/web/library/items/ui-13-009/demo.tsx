"use client";

import { Badge } from "./component";

const badgeClass = "px-[2.2cqw] py-[1.5cqw] text-[3.6cqw] leading-none";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <section className="shelf mt-[1cqw] w-[88cqw] p-[2.8cqw]" aria-labelledby="dish-badge-title">
        <div className="flex items-center justify-between gap-[3cqw]">
          <p className="font-mono text-[3.3cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Lunch menu
          </p>
          <Badge variant="outline" className={badgeClass}>Lunch today</Badge>
        </div>
        <h2 id="dish-badge-title" className="display mt-[2.5cqw] text-[7cqw] leading-none">
          Baked fish
        </h2>
        <p className="mt-[1.5cqw] text-[4cqw] leading-snug text-steel">
          Lemon, tomato and rice.
        </p>
        <div className="mt-[2.8cqw] flex flex-wrap gap-[1.6cqw]" aria-label="Dish notes">
          <Badge className={badgeClass}>Contains fish</Badge>
          <Badge variant="secondary" className={badgeClass}>Gluten free</Badge>
          <Badge variant="outline" className={badgeClass}>Chef’s pick</Badge>
        </div>
        <div className="mt-[3cqw] flex items-center justify-between border-t border-rail pt-[2.4cqw]">
          <p className="text-[4.6cqw] font-semibold tabular-nums">£18.00</p>
          <Badge variant="secondary" className={badgeClass}>Kitchen open</Badge>
        </div>
      </section>
    </div>
  );
}
