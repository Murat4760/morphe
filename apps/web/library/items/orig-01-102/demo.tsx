"use client";

import { useEffect, useRef, useState } from "react";
import BillSplitter, { useBillSplitterState, type BillAssignments, type BillLine } from "./component";

const lines: BillLine[] = [
  { id: "flatbread", name: "Lamb flatbread", priceCents: 1860 },
  { id: "salad", name: "Citrus salad", priceCents: 940 },
  { id: "fish", name: "Baked fish", priceCents: 1785 },
];

const initialAssignments: BillAssignments = {
  flatbread: ["A", "B"],
  salad: ["A", "C"],
  fish: ["B", "C"],
};

function useReducedMotionPreference() {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const userTouched = useRef(false);
  const reduced = useReducedMotionPreference();
  const [insidePreview, setInsidePreview] = useState(false);
  const bill = useBillSplitterState(lines, {
    guestCount: 3,
    initialTipPercent: 10,
    initialAssignments,
  });

  useEffect(() => {
    setInsidePreview(Boolean(rootRef.current?.closest("[data-preview-item]")));
  }, []);

  const active = reduced === false || (reduced === true && insidePreview);
  const { setMode, setTipPercent, toggleAssignee } = bill;

  useEffect(() => {
    if (!active) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!userTouched.current) setTipPercent(15);
      }, 650),
      window.setTimeout(() => {
        if (!userTouched.current) setMode("dish");
      }, 1250),
      window.setTimeout(() => {
        if (!userTouched.current) toggleAssignee("salad", "B");
      }, 1850),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [active, setMode, setTipPercent, toggleAssignee]);

  const stopDemo = () => {
    userTouched.current = true;
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full"
      style={{ boxSizing: "border-box", paddingBottom: "18%" }}
      onPointerDownCapture={stopDemo}
      onKeyDownCapture={stopDemo}
    >
      <BillSplitter
        lines={lines}
        mode={bill.mode}
        tipPercent={bill.tipPercent}
        assignments={bill.assignments}
        onModeChange={bill.setMode}
        onTipPercentChange={bill.setTipPercent}
        onToggleAssignee={bill.toggleAssignee}
        guestCount={3}
        tipOptions={[0, 10, 15]}
        currency="GBP"
        title="Split the bill"
      />
    </div>
  );
}
