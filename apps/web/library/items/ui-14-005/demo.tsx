"use client";

import { CornerUpLeft, CornerUpRight } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import DirectionCard from "./component";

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

const turns = [
  {
    distance: 180,
    direction: "right",
    to: "High Street",
    iconType: CornerUpRight,
  },
  {
    distance: 350,
    direction: "left",
    to: "Station Road",
    iconType: CornerUpLeft,
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [firstTurn, setFirstTurn] = useState(0);
  const reduced = reducedFrame === true;
  const directionValues = reduced
    ? [turns[firstTurn], turns[(firstTurn + 1) % turns.length]]
    : turns;

  return (
    <div ref={rootRef} className="@container relative flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .direction-demo-card {
          width: 74cqw !important;
          height: 51cqw !important;
          gap: 2.2cqw !important;
          padding: 3cqw !important;
          border-radius: 4.5cqw !important;
        }
        .direction-demo-card > div:first-child {
          gap: 1.2cqw !important;
        }
        .direction-demo-card > div:first-child > p:first-child {
          font-size: 8.4cqw !important;
          letter-spacing: -0.03em !important;
        }
        .direction-demo-card > div:first-child > p:first-child span {
          font-size: 4cqw !important;
        }
        .direction-demo-card .direction-current-icon svg {
          width: 11cqw !important;
          height: 11cqw !important;
        }
        .direction-demo-card > div:first-child > p:last-child {
          font-size: 3.9cqw !important;
          line-height: 1.15 !important;
        }
        .direction-demo-card > div:last-child {
          gap: 1.5cqw !important;
        }
        .direction-demo-card > div:last-child svg {
          width: 6.4cqw !important;
          height: 6.4cqw !important;
        }
        .direction-demo-card [class*="w-1.5"] {
          width: 1.4cqw !important;
        }
        .direction-next {
          min-width: 18cqw;
          min-height: 15cqw;
          border-radius: 2cqw;
          font-size: 4.2cqw;
          line-height: 1;
        }
      `}</style>
      {reducedFrame !== null && (
        <>
          {reduced && (
            <button
              type="button"
              className="direction-next absolute right-[3cqw] top-[2cqw] z-10 border border-ink bg-white font-semibold text-ink"
              onClick={() => setFirstTurn((current) => (current + 1) % turns.length)}
            >
              Next turn
            </button>
          )}
          <div className="pt-[3cqw]">
            <DirectionCard
              className="direction-demo-card"
              directionValues={directionValues}
              duration={3600}
              paused={reduced}
            />
          </div>
        </>
      )}
    </div>
  );
}
