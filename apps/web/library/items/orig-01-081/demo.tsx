"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import PaymentRetryPanel, { type PaymentRetryPanelHandle } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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

function DemoScene({ reduced }: { reduced: boolean }) {
  const interacted = useRef(false);
  const panelRef = useRef<PaymentRetryPanelHandle>(null);

  useEffect(() => {
    if (reduced) return undefined;
    const timer = window.setTimeout(() => {
      if (interacted.current) return;
      panelRef.current?.runAction("retry");
    }, 520);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const stopAutoDemo = () => {
    interacted.current = true;
  };

  return (
    <div className="h-full w-full" onKeyDown={stopAutoDemo} onPointerDown={stopAutoDemo}>
      <PaymentRetryPanel ref={panelRef} retryResult="declined" retryDelay={720} />
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      {reduced !== null && <DemoScene reduced={reduced} />}
    </div>
  );
}
