"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import OriginalLanguageReviewToggle from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const review = {
  translatedText: "The food arrived hot and the service was calm. The grilled fish was fresh, and I still think about the bread.",
  originalText: "Yemekler sıcak geldi, servis sakindi. Izgara balık tazeydi; ekmek hâlâ aklımda.",
  pageLanguage: "en",
  pageLanguageLabel: "English",
  originalLanguage: "tr",
  originalLanguageLabel: "Turkish",
  meta: "Translation written by the restaurant team",
};

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => setShowOriginal(true), 850);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopAutoDemo = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[3%] text-ink"
      onKeyDown={stopAutoDemo}
      onPointerDown={stopAutoDemo}
    >
      <div className="w-[94cqw] text-[4cqw]">
        <OriginalLanguageReviewToggle
          review={review}
          showOriginal={showOriginal}
          onShowOriginalChange={setShowOriginal}
        />
      </div>
    </div>
  );
}
