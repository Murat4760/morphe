"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "./component";

const stageWidth = 560;
const stageHeight = 308;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .menu-item-demo [data-slot="item-group"] { gap: 12px; }
        .menu-item-demo [data-slot="item"] { gap: 14px; padding: 12px 14px; border-radius: 10px; background: #ffffff; }
        .menu-item-demo [data-slot="item-media"] { width: 68px; height: 68px; border-radius: 8px; }
        .menu-item-demo [data-slot="item-content"] { min-width: 0; gap: 3px; }
        .menu-item-demo [data-slot="item-title"] { font-size: 25px; line-height: 1.05; letter-spacing: -0.01em; }
        .menu-item-demo [data-slot="item-description"] { font-size: 18px; line-height: 1.15; }
        .menu-item-price { font-size: 21px; line-height: 1; font-weight: 650; font-variant-numeric: tabular-nums; white-space: nowrap; }
      `}</style>
      <div className="menu-item-demo flex h-full flex-col px-4 py-3">
        <div className="flex items-end justify-between pb-3">
          <div>
            <h2 className="display text-[31px] leading-none">Today’s plates</h2>
          </div>
          <p className="pb-[2px] text-[15px] leading-none text-steel">12:00 to 15:00</p>
        </div>
        <ItemGroup>
          <Item variant="outline">
            <ItemMedia variant="image">
              <img alt="Baked fish with lemon and tomato" height={900} src="/library/samples/02.webp" width={1200} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Baked sea bass</ItemTitle>
              <ItemDescription>Lemon, herbs · contains fish</ItemDescription>
            </ItemContent>
            <ItemActions>
              <span className="menu-item-price">£18</span>
            </ItemActions>
          </Item>
          <Item variant="outline">
            <ItemMedia variant="image">
              <img alt="Two pieces of pistachio baklava" height={900} src="/library/samples/04.webp" width={1200} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Pistachio baklava</ItemTitle>
              <ItemDescription>Two pieces · contains nuts, gluten</ItemDescription>
            </ItemContent>
            <ItemActions>
              <span className="menu-item-price">£7</span>
            </ItemActions>
          </Item>
        </ItemGroup>
      </div>
    </Stage>
  );
}
