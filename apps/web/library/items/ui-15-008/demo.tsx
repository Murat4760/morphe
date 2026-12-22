"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Button } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setLoading(false), 2400);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [reducedFrame]);

  const showLoading = () => {
    if (loading) return;
    setLoading(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setLoading(false), 1600);
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[5cqw] pb-[max(64px,22cqw)] pt-[2.5cqw]">
        <section className="shelf flex w-full flex-col items-center px-[5cqw] py-[1.7cqw] text-center">
          <h2 className="display whitespace-nowrap text-[clamp(17px,6.2cqw,40px)] leading-none">
            Counter seats at 19:30
          </h2>
          <p className="mt-[1.2cqw] text-[clamp(12px,4cqw,23px)] leading-tight text-steel">
            Two seats · ₺480 a person
          </p>
          <Button
            className="mt-[2cqw] h-[clamp(40px,8cqw,58px)] px-[clamp(18px,5cqw,32px)] text-[clamp(14px,4.2cqw,27px)] sm:h-[clamp(40px,8cqw,58px)] sm:text-[clamp(14px,4.2cqw,27px)]"
            loading={loading && reducedFrame === false}
            onClick={showLoading}
            size="lg"
          >
            Book counter seats
          </Button>
          <p className="mt-[1.8cqw] font-mono text-[clamp(11px,3.6cqw,20px)] font-semibold leading-none text-ink">
            Tables held 15 min
          </p>
        </section>
      </div>
    </div>
  );
}
