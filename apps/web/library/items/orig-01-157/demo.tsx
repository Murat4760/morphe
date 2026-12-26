"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import StoryLengthSwitch, { type StoryVersion } from "./component";

const versions: StoryVersion[] = [
  {
    id: "line",
    label: "One line",
    readingTime: "5 seconds",
    text: "Bread, fire and seasonal vegetables, served without fuss.",
  },
  {
    id: "minute",
    label: "One minute",
    readingTime: "30 seconds",
    text: "The kitchen begins with the morning delivery: flour, vegetables, fish and herbs. At five the oven is lit and the menu is narrowed to what is good that day. The cooking stays simple: heat, timing, sharp leaves, warm bread and careful seasoning. Most dishes are meant for the middle of the table, so supper can move at an easy pace.",
  },
  {
    id: "full",
    label: "Full",
    readingTime: "2 minutes",
    text: "The house began as a small dining room built around one wood oven and a short menu. That constraint still shapes the cooking today. Each morning starts with the delivery: flour for the bread, vegetables, fish, meat and herbs from suppliers the kitchen knows well. The team tastes everything before lunch, then decides what belongs on the evening menu. Some dishes stay for a season. Others last only a few days. Bread is mixed after lunch and given time to rest before baking. In the afternoon the room is reset, the oven is lit, sauces are finished and the first vegetables are prepared over coals. When service begins, the menu is deliberately narrow. A short list lets the kitchen cook with attention instead of spectacle. The food is direct: warm bread, sharp salads, vegetables with smoke, fish cooked carefully, and meat served without heavy decoration. Most plates are built for sharing because the table should feel relaxed. Guests can eat quickly before a show or stay through the evening. Either way, the aim is the same: clear cooking, honest portions and a room that feels calm even when it is full.",
  },
];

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const interruptedRef = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [selected, setSelected] = useState("line");

  useEffect(() => {
    if (reduced !== false || interruptedRef.current) return undefined;
    timerRef.current = window.setTimeout(() => setSelected("minute"), 850);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopDemo = () => {
    interruptedRef.current = true;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden pb-[18%]"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <StoryLengthSwitch
        eyebrow="House story"
        title="Why the menu stays short"
        versions={versions}
        selectedVersion={selected}
        onSelectedVersionChange={setSelected}
      />
    </div>
  );
}
