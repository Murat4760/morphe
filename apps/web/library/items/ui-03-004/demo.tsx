"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CardFlip from "./component";

const CARD_WIDTH = 260;
const CARD_HEIGHT = 146;

function Front() {
  return (
    <div className="flex h-full">
      <img
        src="/library/samples/03.webp"
        alt="Adana kebab over flatbread with charred pepper"
        className="h-full w-[42%] shrink-0 object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col p-3">
        <p className="text-t14 font-semibold leading-snug">Adana kebab</p>
        <p className="mt-1 text-[12px] leading-snug text-zinc-500">Flatbread, charred pepper, bulgur</p>
        <p className="mt-auto pt-2 text-t14 font-semibold">£18</p>
      </div>
    </div>
  );
}

function Back() {
  return (
    <div className="flex h-full flex-col p-3.5">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">About this plate</p>
      <p className="mt-2 text-[13px] leading-snug">Hand minced lamb, grilled over charcoal and served on warm flatbread.</p>
      <p className="mt-auto text-[11px] leading-snug text-zinc-500">Contains gluten and sesame. Ask the kitchen about the rest.</p>
    </div>
  );
}

export default function Demo() {
  const wrap = useRef<HTMLDivElement>(null);
  const autoTimer = useRef<number | null>(null);
  const [scale, setScale] = useState(1);
  const [flipped, setFlipped] = useState(false);

  const cancelAutoFlip = useCallback(() => {
    if (autoTimer.current !== null) {
      window.clearTimeout(autoTimer.current);
      autoTimer.current = null;
    }
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const update = () => setScale(Math.min(1.35, el.clientWidth / (CARD_WIDTH + 28), (el.clientHeight - 76) / (CARD_HEIGHT + 16)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = wrap.current;
    if (!root) return undefined;
    const explicitPreviewPlay = root.closest("[data-preview-item]") !== null;
    if (!explicitPreviewPlay && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    autoTimer.current = window.setTimeout(() => {
      autoTimer.current = null;
      setFlipped(true);
    }, 2200);
    return cancelAutoFlip;
  }, [cancelAutoFlip]);

  useEffect(() => {
    const root = wrap.current;
    if (!root) return undefined;
    root.addEventListener("pointerdown", cancelAutoFlip, true);
    root.addEventListener("focusin", cancelAutoFlip, true);
    return () => {
      root.removeEventListener("pointerdown", cancelAutoFlip, true);
      root.removeEventListener("focusin", cancelAutoFlip, true);
    };
  }, [cancelAutoFlip]);

  const changeFlipped = (next: boolean) => {
    cancelAutoFlip();
    setFlipped(next);
  };

  return (
    <div ref={wrap} className="relative h-full w-full overflow-hidden bg-paper">
      <div className="absolute inset-x-0 bottom-16 top-0 flex items-center justify-center">
        <div style={{ width: CARD_WIDTH * scale, height: CARD_HEIGHT * scale }}>
          <div style={{ width: CARD_WIDTH, height: CARD_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }}>
            <CardFlip
              flipped={flipped}
              onFlippedChange={changeFlipped}
              label="Adana kebab card"
              className="aspect-[16/9]"
              front={<Front />}
              back={<Back />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
