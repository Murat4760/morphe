"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  MdOutlineDeck,
  MdOutlineDinnerDining,
  MdOutlineTableBar,
} from "react-icons/md";
import { OptionPicker } from "./component";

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

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>(".picker-stage button")?.click();
    }, 600);
    return () => window.clearTimeout(timer);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="picker-demo relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .picker-demo { container-type: inline-size; }
        .picker-demo .picker-stage > div { margin-top: 0 !important; }
        .picker-demo [role="listbox"] > div {
          gap: 1cqw !important;
          padding: 1cqw !important;
          white-space: normal !important;
        }
        .picker-demo [role="listbox"] button {
          gap: 1.4cqw !important;
          padding: 1.9cqw 3cqw !important;
        }
        .picker-demo [role="listbox"] button svg {
          width: 4.6cqw !important;
          height: 4.6cqw !important;
        }
        .picker-demo [role="listbox"] button span {
          font-size: 4.2cqw !important;
          line-height: 1.1 !important;
        }
        .picker-demo .picker-stage > button {
          gap: 1.8cqw !important;
          padding: 2.6cqw 3.6cqw !important;
          border-radius: 1.6cqw !important;
        }
        .picker-demo .picker-stage > button svg,
        .picker-demo .picker-stage > button > div svg {
          width: 5cqw !important;
          height: 5cqw !important;
        }
        .picker-demo .picker-stage > button > div:last-of-type {
          font-size: 4.6cqw !important;
          line-height: 1.1 !important;
        }
      `}</style>
      <div className="absolute top-[4cqw] right-0 left-0 flex flex-col items-center px-[6cqw] text-center">
        <p className="display text-[6.4cqw] leading-none">Book a table</p>
      </div>
      <div className="picker-stage absolute right-0 bottom-[22cqw] left-0 flex justify-center">
        <OptionPicker
          label="Seating"
          options={[
            { id: "indoor", label: "Indoor", icon: MdOutlineDinnerDining },
            { id: "terrace", label: "Terrace", icon: MdOutlineDeck },
            { id: "counter", label: "Counter", icon: MdOutlineTableBar },
          ]}
        />
      </div>
    </div>
  );
}
