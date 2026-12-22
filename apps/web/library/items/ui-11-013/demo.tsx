"use client";

import { useEffect, useRef, useState } from "react";
import { Flame, Wine } from "lucide-react";
import { BentoCard, BentoGrid } from "./component";

export default function Demo() {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const update = () => setScale(Math.min(1, el.clientWidth / 628, el.clientHeight / 300));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const preventDemoJump = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href='#']")) event.preventDefault();
    };
    el.addEventListener("click", preventDemoJump);
    return () => el.removeEventListener("click", preventDemoJump);
  }, []);

  return (
    <div ref={wrap} className="relative h-full w-full overflow-hidden bg-paper">
      <div
        className="absolute left-1/2 w-[620px]"
        style={{ top: "calc(50% - 28px)", transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <BentoGrid className="auto-rows-[264px] grid-cols-2 gap-3">
          <BentoCard
            className="col-span-1"
            name="Wood fired oven"
            description="Pizzas from the flame."
            href="#"
            cta="See the menu"
            Icon={Flame}
            background={
              <img
                src="/library/samples/07.webp"
                alt="Pizza inside the wood fired oven"
                className="absolute inset-x-0 top-0 h-28 w-full object-cover"
              />
            }
          />
          <BentoCard
            className="col-span-1"
            name="Drinks list"
            description="Spritzes and natural wines."
            href="#"
            cta="Wine list"
            Icon={Wine}
            background={
              <img
                src="/library/samples/10.webp"
                alt="Spritzes and cocktails at the bar"
                className="absolute inset-x-0 top-0 h-28 w-full object-cover"
              />
            }
          />
        </BentoGrid>
      </div>
    </div>
  );
}
