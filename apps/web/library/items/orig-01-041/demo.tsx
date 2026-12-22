"use client";

import { useEffect, useRef, useState } from "react";
import PressClippingCard from "./component";

function usePreviewMotion() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return { rootRef, allowed };
}

export default function Demo() {
  const { rootRef, allowed } = usePreviewMotion();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (allowed !== true) return undefined;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setOpen(true);
    }, 2200);
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [allowed]);

  const stopAutomaticDemo = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden"
      onKeyDownCapture={stopAutomaticDemo}
      onPointerDownCapture={stopAutomaticDemo}
    >
      <PressClippingCard
        quote="A small room that makes Tuesday supper feel worth remembering."
        paragraph="The soup is hot, the bread is crisp and service stays calm when every seat is taken. Prices match the care on the plate."
        month="March note"
        source="city food column, spring"
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}
