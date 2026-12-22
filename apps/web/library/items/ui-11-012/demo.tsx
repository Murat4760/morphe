"use client";

import { useEffect, useRef, useState } from "react";
import { MagicCard } from "./component";

const dishes = [
  { name: "Charred leeks", note: "Walnut tarator, dill", price: "11" },
  { name: "Baked fish", note: "Tomato, lemon, brown butter", price: "24" },
];

const currency = (value: string) => `£${value}`;

export default function Demo() {
  const scope = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState(1);

  useEffect(() => {
    const root = scope.current;
    if (!root) return undefined;
    const update = () => setUnit(Math.max(0.5, root.clientWidth / 280));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = scope.current;
    if (!root) return undefined;
    const explicitPreviewPlay = root.closest("[data-preview-item]") !== null;
    if (!explicitPreviewPlay && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let raf = 0;
    const stop = () => {
      window.cancelAnimationFrame(raf);
      raf = 0;
    };
    const stopForRealInput = (event: Event) => {
      if (event.isTrusted) stop();
    };
    const start = performance.now();
    const tick = (now: number) => {
      if (now - start >= 5000) {
        stop();
        return;
      }
      const t = (now - start) / 1000;
      root.querySelectorAll<HTMLElement>(".magic-card-root").forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const x = r.left + r.width * (0.5 + 0.42 * Math.cos(t * 1.4 + i * 2.3));
        const y = r.top + r.height * (0.5 + 0.42 * Math.sin(t * 1.8 + i * 2.3));
        card.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, bubbles: false, pointerType: "mouse" }));
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    root.addEventListener("pointermove", stopForRealInput, true);
    root.addEventListener("pointerenter", stopForRealInput, true);
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("focusin", stop, true);
    return () => {
      stop();
      root.removeEventListener("pointermove", stopForRealInput, true);
      root.removeEventListener("pointerenter", stopForRealInput, true);
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("focusin", stop, true);
    };
  }, []);

  return (
    <div ref={scope} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-[55cqw] w-full items-center justify-center px-[4cqw]">
        <div className="grid w-full grid-cols-2 gap-[3cqw]">
          {dishes.map((dish) => (
            <MagicCard
              key={dish.name}
              className="magic-card-root rounded-[3cqw]"
              gradientSize={Math.round(120 * unit)}
              gradientFrom="#f2c200"
              gradientTo="#5c666b"
              gradientColor="#eef0ec"
              gradientOpacity={0.9}
            >
              <div className="p-[3cqw]">
                <p className="text-[4.8cqw] font-semibold leading-tight text-ink">{dish.name}</p>
                <p className="mt-[1cqw] text-[4.4cqw] leading-snug text-steel">{dish.note}</p>
                <p className="mt-[2.4cqw] text-[4.8cqw] font-semibold leading-none text-ink">{currency(dish.price)}</p>
              </div>
            </MagicCard>
          ))}
        </div>
      </div>
    </div>
  );
}
