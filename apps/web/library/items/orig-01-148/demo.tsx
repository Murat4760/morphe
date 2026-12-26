"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import TableRequestButtons, { type TableRequest } from "./component";

const initialRequests: TableRequest[] = [
  { id: "water", label: "Water", state: "idle" },
  { id: "bill", label: "Bill", state: "idle" },
  { id: "help", label: "Call someone", state: "idle" },
];

type MotionMode = "unknown" | "full" | "still";

function usePreviewMotion(rootRef: RefObject<HTMLDivElement | null>): MotionMode {
  const [mode, setMode] = useState<MotionMode>("unknown");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setMode(!query.matches || inPreview ? "full" : "still");
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return mode;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionMode = usePreviewMotion(rootRef);
  const [requests, setRequests] = useState<TableRequest[]>(initialRequests);
  const interacted = useRef(false);

  const ask = (id: string, automatic = false) => {
    if (!automatic) interacted.current = true;
    setRequests((current) =>
      current.map((request) => (request.id === id && request.state === "idle" ? { ...request, state: "asked", askedAt: "20:14" } : request)),
    );
  };

  const answer = (id: string) => {
    setRequests((current) =>
      current.map((request) => (request.id === id && request.state === "asked" ? { ...request, state: "answered" } : request)),
    );
  };

  const takeBack = (id: string) => {
    interacted.current = true;
    setRequests((current) =>
      current.map((request) => (request.id === id && request.state === "asked" ? { ...request, state: "idle", askedAt: undefined } : request)),
    );
  };

  useEffect(() => {
    if (motionMode !== "full") return undefined;
    const run = (delay: number, action: () => void) =>
      window.setTimeout(() => {
        if (!interacted.current) action();
      }, delay);
    const timers = [
      run(280, () => ask("water", true)),
      run(850, () => ask("bill", true)),
      run(1320, () => answer("water")),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [motionMode]);

  return (
    <div ref={rootRef} className="h-full w-full pb-14">
      <TableRequestButtons requests={requests} onAsk={(id) => ask(id)} onTakeBack={takeBack} />
    </div>
  );
}
