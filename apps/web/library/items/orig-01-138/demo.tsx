"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import PlainWordsPolicy, { type PolicyRule } from "./component";

const rules: PolicyRule[] = [
  {
    id: "no-show",
    amount: "£20",
    plain: "No-show fee: £20 a guest.",
    full: "If a party does not arrive and does not cancel, a fee of £20 for each guest is charged.",
  },
  {
    id: "late-cancel",
    amount: "£10",
    plain: "Late cancellation: £10 a guest.",
    full: "If a booking is cancelled after 12:00 on the day of the meal, a fee of £10 for each guest is charged.",
  },
  {
    id: "held-table",
    plain: "Tables are held for 15 minutes.",
    full: "After 15 minutes the table may be given to another guest unless the party tells the restaurant.",
  },
];

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const reduced = usePreviewReducedMotion(rootRef);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setOpenId("no-show");
    }, 430);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <PlainWordsPolicy
        rules={rules}
        openId={openId}
        onOpenChange={(id) => {
          interacted.current = true;
          setOpenId(id);
        }}
      />
    </div>
  );
}
