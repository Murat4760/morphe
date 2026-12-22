"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { ChoicePoll } from "./component";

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
  const touched = useRef(false);
  const titleId = useId();
  const reduced = useStandaloneReducedMotion(rootRef);
  const [choice, setChoice] = useState("soup");

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!touched.current) setChoice("rice");
      }, 800),
      window.setTimeout(() => {
        if (!touched.current) setChoice("soup");
      }, 3600),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  const stopDemo = () => {
    touched.current = true;
  };

  return (
    <div
      ref={rootRef}
      className="@container ballot-demo relative h-full w-full overflow-hidden bg-paper text-ink"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <style>{`
        .ballot-demo [data-slot="choice-poll"] { gap: 1cqw; }
        .ballot-demo [data-slot="choice-poll-header"] { gap: 0.5cqw; }
        .ballot-demo [data-slot="choice-poll-title"] { font-size: 4.8cqw; line-height: 1.1; letter-spacing: -0.02em; }
        .ballot-demo [data-slot="choice-poll-description"] { font-size: 3.3cqw; line-height: 1.2; }
        .ballot-demo [data-slot="choice-poll-options"] { gap: 1cqw; }
        .ballot-demo [data-slot="choice-poll-option"] {
          min-height: 10cqw; gap: 1.6cqw; align-items: center;
          padding: 1.2cqw 1.8cqw; border-width: 0.35cqw; border-radius: 1.8cqw;
        }
        .ballot-demo [data-slot="choice-poll-indicator"] { width: 4cqw; height: 4cqw; border-width: 0.4cqw; }
        .ballot-demo [data-slot="choice-poll-indicator"] svg { width: 2.5cqw; height: 2.5cqw; }
        .ballot-demo [data-slot="choice-poll-label"] { font-size: 3.8cqw; line-height: 1.15; }
        .ballot-demo [data-slot="choice-poll-footer"] { font-size: 3.1cqw; line-height: 1.2; }
      `}</style>
      <div className="absolute inset-x-0 top-0 flex h-[55cqw] items-start justify-center px-[4cqw] pt-[3cqw]">
        <section className="shelf w-[88cqw] p-[2cqw]">
          <ChoicePoll.Root
            className="w-full"
            onValueChange={(value) => setChoice(Array.isArray(value) ? (value[0] ?? "") : value)}
            value={choice}
          >
            <ChoicePoll.Header>
              <ChoicePoll.Title id={titleId}>Pick Friday’s special</ChoicePoll.Title>
              <ChoicePoll.Description>
                One tap chooses the plate the kitchen tests next.
              </ChoicePoll.Description>
            </ChoicePoll.Header>
            <ChoicePoll.Options aria-labelledby={titleId}>
              <ChoicePoll.Option value="soup">
                <ChoicePoll.Indicator />
                <ChoicePoll.Label>Celeriac soup · £7</ChoicePoll.Label>
              </ChoicePoll.Option>
              <ChoicePoll.Option value="rice">
                <ChoicePoll.Indicator />
                <ChoicePoll.Label>Herb rice salad · £9</ChoicePoll.Label>
              </ChoicePoll.Option>
            </ChoicePoll.Options>
            <ChoicePoll.Footer>
              <span>Your pick stays on this device.</span>
            </ChoicePoll.Footer>
          </ChoicePoll.Root>
        </section>
      </div>
    </div>
  );
}
