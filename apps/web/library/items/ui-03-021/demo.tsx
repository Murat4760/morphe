"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import SyncedTranscript, { type TranscriptSegment } from "./component";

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

const segments: TranscriptSegment[] = [
  {
    speaker: "Chef",
    start: 0.6,
    end: 6.2,
    text: "We shape the dough after its overnight rest. Each round gets a light dusting of flour.",
  },
  {
    speaker: "Host",
    start: 6.9,
    end: 8.7,
    text: "What happens next?",
  },
  {
    speaker: "Chef",
    start: 9.4,
    end: 15.8,
    text: "The oven comes up early. Bread goes in first, then vegetables roast for lunch.",
  },
  {
    speaker: "Host",
    start: 16.5,
    end: 22.8,
    text: "When service starts, one person finishes plates and one person checks every table.",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  if (reduced === null) return <div ref={rootRef} className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .transcript-demo > div:first-child {
          gap: 2cqw;
          padding: 2.4cqw 4cqw 0;
        }
        .transcript-demo > div:first-child p:first-child {
          font-size: 3.1cqw;
          line-height: 1.2;
        }
        .transcript-demo > div:first-child p:last-child {
          font-size: 4cqw;
          line-height: 1.2;
          margin-top: 0.5cqw;
        }
        .transcript-demo > div:first-child > button {
          height: 6.8cqw;
          padding-inline: 2.3cqw;
          font-size: 3.4cqw;
        }
        .transcript-demo section {
          height: 27cqw;
          padding: 2.2cqw 4cqw;
        }
        .transcript-demo section .mt-5 {
          margin-top: 2.2cqw;
        }
        .transcript-demo section .mb-1 {
          gap: 1.2cqw;
          margin-bottom: 0.8cqw;
          font-size: 3.2cqw;
          line-height: 1.2;
        }
        .transcript-demo section .mb-1 > span:first-child {
          width: 4.4cqw;
          height: 4.4cqw;
          font-size: 2.7cqw;
        }
        .transcript-demo section button.block {
          font-size: 4.05cqw;
          line-height: 1.42;
        }
        .transcript-demo > div:last-child {
          gap: 2.3cqw;
          padding: 1.7cqw 4cqw;
        }
        .transcript-demo > div:last-child > button {
          width: 7cqw;
          height: 7cqw;
        }
        .transcript-demo > div:last-child > button svg {
          width: 3.4cqw;
          height: 3.4cqw;
        }
        .transcript-demo > div:last-child > span {
          width: auto;
          min-width: 6cqw;
          font-size: 3.2cqw;
        }
        .transcript-demo [role="slider"] {
          height: 5.5cqw;
        }
      `}</style>
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pb-[20cqw] pt-[2cqw]">
        <SyncedTranscript
          autoPlay={!reduced}
          className="transcript-demo w-[92cqw] max-w-none border-rail bg-white text-ink"
          duration={23.4}
          segments={segments}
          title="Morning prep transcript"
        />
      </div>
    </div>
  );
}
