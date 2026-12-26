"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import GuestQuestionBoard, { type GuestQuestion, type GuestQuestionBoardHandle } from "./component";

const questions: GuestQuestion[] = [
  {
    id: "terrace",
    question: "Is the terrace covered?",
    houseAnswer: "Yes, it has a fixed cover and side screens.",
    guestAnswer: "Dry in light rain.",
    initialCount: 11,
  },
  {
    id: "pram",
    question: "Can we bring a pram?",
    houseAnswer: "Yes, the side entrance has no steps.",
    initialCount: 11,
  },
  {
    id: "parking",
    question: "Is there parking nearby?",
    houseAnswer: "The side street has paid parking after 18:00.",
    initialCount: 4,
  },
];

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<GuestQuestionBoardHandle>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  const stopAutoDemo = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => {
      boardRef.current?.toggleSameQuestion("pram");
      timerRef.current = null;
    }, 620);
    return stopAutoDemo;
  }, [reduced, stopAutoDemo]);

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden bg-paper text-ink"
      onKeyDown={stopAutoDemo}
      onPointerDown={stopAutoDemo}
    >
      <div className="box-border h-full w-full p-[2%] pb-[20%]">
        {reduced !== null && <GuestQuestionBoard ref={boardRef} questions={questions} reducedMotion={reduced} />}
      </div>
    </div>
  );
}
