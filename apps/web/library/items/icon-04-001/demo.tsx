"use client";

import { SketchIcon } from "./component";

const dishes = [
  { icon: "chefs-pick", name: "Chef's pick", note: "Seasonal plate", price: "$18" },
  { icon: "fish", name: "Wood-fired fish", note: "Lemon and herbs", price: "$24" },
  { icon: "croissant", name: "Croissant", note: "Baked this morning", price: "$6" },
  { icon: "coffee", name: "Coffee", note: "Espresso or filter", price: "$4" },
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="px-[3.5cqw] pt-[2.5cqw]">
        <section className="shelf mx-auto flex h-[52cqw] w-[93cqw] flex-col p-[2.5cqw]" aria-labelledby="artisan-menu-title">
          <div className="flex items-baseline justify-between gap-[2cqw]">
            <h2 id="artisan-menu-title" className="text-[4.8cqw] font-semibold leading-none">Menu notes</h2>
            <p className="text-[3.6cqw] leading-none text-steel">12:00 to 23:00</p>
          </div>
          <div className="mt-[2cqw] grid flex-1 content-center gap-[1.4cqw]">
            {dishes.map(({ icon, name, note, price }) => (
              <article key={icon} className="flex min-h-[7.2cqw] items-center gap-[2cqw] rounded-[1.8cqw] border border-rail bg-white px-[2cqw] py-[1cqw]">
                <SketchIcon name={icon} size="6.5cqw" strokeWidth={1.7} className="shrink-0" />
                <div className="flex min-w-0 flex-1 items-baseline gap-[1.4cqw]">
                  <h3 className="shrink-0 text-[4.2cqw] font-semibold leading-none">{name}</h3>
                  <p className="min-w-0 flex-1 truncate text-[3.5cqw] leading-none text-steel">{note}</p>
                </div>
                <p className="shrink-0 text-[4.1cqw] font-semibold leading-none">{price}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
