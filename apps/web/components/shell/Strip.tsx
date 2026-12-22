"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useCart } from "@/components/library/cart";
import Preview from "@/components/library/Preview";
import { Carousel, CarouselContent, CarouselItem, CarouselNavigation } from "@/library/items/ui-01-006/component";
import { kitNames } from "@/library/index.generated";
import type { Item } from "@/library/types";

export default function Strip({ entries }: { entries: Item[] }) {
  const cart = useCart();
  const reduce = useReducedMotion();
  return (
    <section aria-label="One form from each group">
      <Carousel disableDrag={false}>
        <CarouselContent className="items-start pt-14" transition={{ type: "tween", duration: reduce ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}>
          {entries.map((item) => {
            const inCart = cart.has(item.id);
            return (
              <CarouselItem key={item.id} className="relative basis-[88%] pr-5 sm:basis-1/2 sm:pr-6 xl:basis-1/3">
                <div className="m-plate m-specimen aspect-[4/3] overflow-hidden">
                  <Preview item={item} />
                </div>
                <div className="m-entry mt-3">
                  <span className="m-num" data-chosen={inCart ? "true" : undefined}>
                    {item.n}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">
                      <Link href={`/library/${item.id.toLowerCase()}`} className="m-link">
                        {item.name}
                      </Link>
                    </p>
                    <p className="text-m-15 text-m-muted">
                      {item.category} · {kitNames[item.kit] ?? item.kit}
                    </p>
                    <button
                      type="button"
                      className="m-btn m-btn-quiet mt-3 px-3"
                      onClick={() => (inCart ? cart.remove(item.id) : cart.add(item.id))}
                    >
                      {inCart ? "Remove" : "Add to cart"} <span className="sr-only">{item.name}</span>
                    </button>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <p className="absolute top-3 left-0 text-m-15 text-m-muted">One live form from each group</p>
        <CarouselNavigation
          alwaysShow
          className="m-carousel-nav pointer-events-none absolute top-0 right-0 left-auto flex w-auto translate-y-0 justify-end gap-2 px-0"
          classNameButton="pointer-events-auto rounded-[4px] border border-m-line bg-transparent p-3.5 transition-none hover:bg-m-raised disabled:opacity-40"
        />
      </Carousel>
    </section>
  );
}
