"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  CheckmarkCircle02Icon,
  Clock01Icon,
  CreditCardIcon,
  Notification03Icon,
  ShoppingCart01Icon,
} from "./component";

type IconHandle = {
  startAnimation: () => void;
  stopAnimation: () => void;
};

const steps = [
  { label: "Placed", detail: "18:02", Icon: ShoppingCart01Icon },
  { label: "Paid", detail: "£36.50", Icon: CreditCardIcon },
  { label: "Kitchen", detail: "grill", Icon: Notification03Icon },
  { label: "Ready", detail: "about 18:25", Icon: Clock01Icon },
  { label: "Collected", detail: "counter", Icon: CheckmarkCircle02Icon },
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
  const handlesRef = useRef(new Map<number, IconHandle>());
  const reduced = useStandaloneReducedMotion(rootRef);
  const [step, setStep] = useState(2);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced !== false || !visible) return undefined;
    const interval = window.setInterval(() => setStep((current) => (current + 1) % steps.length), 1500);
    return () => window.clearInterval(interval);
  }, [reduced, visible]);

  useEffect(() => {
    for (const [index, handle] of handlesRef.current) {
      if (index === step && visible && reduced === false) handle.startAnimation();
      else handle.stopAnimation();
    }
  }, [step, visible, reduced]);

  useEffect(() => {
    const handles = handlesRef.current;
    return () => {
      for (const handle of handles.values()) handle.stopAnimation();
    };
  }, []);

  const registerIcon = (index: number) => (handle: IconHandle | null) => {
    if (handle) handlesRef.current.set(index, handle);
    else handlesRef.current.delete(index);
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[1.8cqw]" aria-labelledby="order-tracking-title">
        <div className="flex items-baseline justify-between gap-[2cqw] px-[0.4cqw]">
          <h2 id="order-tracking-title" className="text-[4cqw] font-semibold leading-none">Sample order</h2>
          <p className="font-mono text-[3.2cqw] font-semibold uppercase tracking-[0.04em] text-steel">tracking</p>
        </div>
        <div className="mt-[1.5cqw] grid flex-1 grid-rows-5 overflow-hidden rounded-[1.6cqw] border border-rail bg-white">
          {steps.map(({ label, detail, Icon }, index) => {
            const active = index === step;
            const done = index < step;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => setStep(index)}
                className={`flex min-h-0 touch-manipulation items-center gap-[1.6cqw] border-l-[0.8cqw] px-[2cqw] text-left transition-colors duration-150 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink ${
                  active ? "border-ink bg-accent" : "border-transparent"
                } ${index > 0 ? "border-t border-t-rail" : ""}`}
              >
                <span className={`flex size-[7cqw] shrink-0 items-center justify-center rounded-full border ${done ? "border-ink bg-ink text-paper" : active ? "border-ink bg-white" : "border-rail text-steel"}`}>
                  <Icon ref={registerIcon(index)} size={24} className="[&_svg]:size-[5.8cqw]" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 items-baseline justify-between gap-[1.5cqw]">
                  <span className={`truncate text-[3.9cqw] font-semibold leading-tight ${active ? "text-ink" : done ? "text-ink" : "text-steel"}`}>{label}</span>
                  <span className="shrink-0 font-mono text-[3.1cqw] leading-tight text-steel">{detail}</span>
                </span>
                <span className={`size-[1.7cqw] rounded-full ${active ? "bg-ink" : done ? "bg-ink" : "bg-rail"}`} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
