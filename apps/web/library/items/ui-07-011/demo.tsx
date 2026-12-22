"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import VoucherCodeField from "./component";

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
  const [message, setMessage] = useState("Use the code on your gift card.");

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>(".voucher-open")?.click();
    }, 360);
    return () => window.clearTimeout(timer);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="voucher-demo @container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .voucher-demo .voucher-label {
          margin-bottom: 1.6cqw !important;
          font-size: 4.2cqw !important;
          line-height: 1.1 !important;
        }
        .voucher-demo .voucher-pill {
          height: 16cqw !important;
          border-radius: 8cqw !important;
        }
        .voucher-demo .voucher-pill > div {
          gap: 1cqw !important;
          padding-left: 3.6cqw !important;
          padding-right: 2cqw !important;
        }
        .voucher-demo .voucher-open {
          font-size: 4.4cqw !important;
          line-height: 1.1 !important;
        }
        .voucher-demo .voucher-pill form > span,
        .voucher-demo .voucher-pill input {
          font-size: 4.4cqw !important;
          line-height: 1.1 !important;
        }
        .voucher-demo .voucher-submit {
          min-height: 11cqw !important;
          padding: 1cqw 3cqw !important;
          font-size: 4cqw !important;
          line-height: 1.1 !important;
        }
      `}</style>
      <div className="flex h-full w-full items-center justify-center px-[7cqw] pb-[max(56px,9cqw)]">
        <div className="w-[86cqw]">
          <div>
            <VoucherCodeField
              closedWidth="76%"
              initialValue="TABLE-2026"
              label="Gift or promo code"
              onActivate={() => setMessage("Code added to your order.")}
              openWidth="100%"
            />
          </div>
          <p aria-live="polite" className="mt-[3cqw] text-[4cqw] leading-snug text-steel">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
