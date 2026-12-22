"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import DoubleUnderline from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [demoHover, setDemoHover] = useState(false);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const show = window.setTimeout(() => setDemoHover(true), 450);
    const hide = window.setTimeout(() => setDemoHover(false), 3800);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [reducedFrame]);

  const active = demoHover && reducedFrame === false;

  return (
    <div ref={rootRef} className="rule-demo @container relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .rule-demo .demo-hover {
          letter-spacing: -0.01em;
        }
        .rule-demo .demo-hover > span[aria-hidden="true"]:nth-of-type(1) {
          opacity: 0.5;
        }
        .rule-demo .demo-hover > span[aria-hidden="true"]:nth-of-type(2) {
          top: -1px;
          opacity: 1;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-preview-item] .travelling-rule {
            transition-property: letter-spacing, color !important;
            transition-duration: 500ms !important;
            transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1) !important;
          }
          [data-preview-item] .travelling-rule > span[aria-hidden="true"]:nth-of-type(1) {
            transition-property: opacity !important;
            transition-duration: 500ms !important;
            transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1) !important;
          }
          [data-preview-item] .travelling-rule > span[aria-hidden="true"]:nth-of-type(2) {
            transition-property: top, opacity !important;
            transition-duration: 500ms !important;
            transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1) !important;
          }
        }
      `}</style>
      <div className="absolute inset-x-0 bottom-16 top-0 flex flex-col items-center justify-center px-[6cqw] text-center">
        <h2 className="display text-[8cqw] leading-none">Lunch at noon</h2>
        <a
          className="mt-[3cqw] inline-flex min-h-[10cqw] items-center rounded-[1.5cqw] px-[2cqw] py-[1cqw] outline-none focus-visible:ring-2 focus-visible:ring-ink"
          href="#kitchen-hours"
        >
          <DoubleUnderline
            className={`travelling-rule text-[5.5cqw] font-semibold leading-none ${active ? "demo-hover" : ""}`}
          >
            See kitchen hours
          </DoubleUnderline>
        </a>
        <p className="mt-[1.3cqw] text-[3.5cqw] leading-snug text-steel">12:00–22:00 · 000 000 0000</p>
      </div>
    </div>
  );
}
