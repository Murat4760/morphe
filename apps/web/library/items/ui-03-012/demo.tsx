"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { Toaster, usePromiseToast } from "./component";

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
  const toaster = usePromiseToast();
  const { show } = toaster;
  const waitTimers = useRef<Set<number>>(new Set());

  const wait = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(() => {
        waitTimers.current.delete(id);
        resolve();
      }, ms);
      waitTimers.current.add(id);
    });
  }, []);

  useEffect(() => {
    const timers = waitTimers.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const holdTable = useCallback(() => {
    show(
      async () => {
        await wait(1500);
      },
      {
        loading: "Holding table",
        waiting: "19:30 for two",
        success: ["Table held", "19:30 for two"],
        error: "Hold failed",
        undo: {
          run: () => wait(700),
          loading: ["Releasing", "Opening 19:30"],
          success: ["Table open", "19:30 is open"],
        },
      }
    );
  }, [show, wait]);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setTimeout(() => {
      holdTable();
    }, 650);
    return () => window.clearTimeout(timer);
  }, [reducedFrame, holdTable]);

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[2cqw] pt-[2cqw] pb-[max(64px,22cqw)]">
      <style>{`
        .promise-stage { width: 300px; zoom: 0.75; transform-origin: top center; }
        @container (min-width: 480px) {
          .promise-stage { zoom: 1.55; }
        }
        .promise-stage .promise-toaster li p:first-of-type { font-size: 17px; line-height: 1.15; }
        .promise-stage .promise-toaster li p + p { font-size: 13px; line-height: 1.2; }
        @container (max-width: 320px) {
          .promise-kicker, .promise-detail { display: none !important; }
        }
      `}</style>
      <div ref={rootRef} className="promise-stage shrink-0">
        <div className="overflow-hidden rounded-[22px] border border-rail bg-white shadow-[0_10px_28px_rgba(20,24,26,0.08)]">
          <div className="p-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[19px] font-semibold leading-tight">Table for two</p>
                <p className="promise-detail mt-0.5 text-[13px] leading-snug text-steel">Tonight 19:30 · £20 deposit · Window table</p>
              </div>
            </div>
            <button
              type="button"
              data-hold-table
              onClick={holdTable}
              className="btn mt-2.5 h-11 min-h-11 w-full px-3 py-1 text-[15px]"
            >
              Hold the table
            </button>
          </div>
          <div className="px-2 pb-2">
            <Toaster toaster={toaster} className="promise-toaster h-[68px]" />
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
