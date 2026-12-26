"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import {
  CheckCheckIcon,
  CircleCheckBigIcon,
  CloudCheckIcon,
  CloudOffIcon,
  LoaderCircleIcon,
  MailWarningIcon,
  RefreshCwIcon,
  SaveIcon,
  type LoaderCircleIconHandle,
} from "./component";

type StatusIcon = typeof LoaderCircleIcon;

type SaveStatus = {
  id: string;
  label: string;
  words: string;
  Icon: StatusIcon;
};

const statuses: SaveStatus[] = [
  { id: "saving", label: "Saving", words: "Saving booking details…", Icon: LoaderCircleIcon },
  { id: "copy", label: "Local copy", words: "Writing a local copy…", Icon: SaveIcon },
  { id: "checked", label: "Checked", words: "Guest details checked", Icon: CheckCheckIcon },
  { id: "saved", label: "Saved", words: "Booking details saved", Icon: CircleCheckBigIcon },
  { id: "synced", label: "Synced", words: "Saved copy is in sync", Icon: CloudCheckIcon },
  { id: "offline", label: "Offline", words: "Offline. Changes stay on this device", Icon: CloudOffIcon },
  { id: "retry", label: "Retry", words: "Retrying sync…", Icon: RefreshCwIcon },
  { id: "email", label: "Email", words: "Confirmation email needs a retry", Icon: MailWarningIcon },
];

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
  const iconRefs = useRef<Record<string, LoaderCircleIconHandle | null>>({});
  const [stepIndex, setStepIndex] = useState(0);
  const displayIndex = reducedFrame === true ? 3 : stepIndex;
  const current = statuses[displayIndex];
  const ActiveIcon = current.Icon;

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const pass = [1, 2, 3, 4];
    const timers = pass.map((step, index) => window.setTimeout(() => setStepIndex(step), 900 * (index + 1)));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame]);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    let cancelled = false;
    const frame = window.requestAnimationFrame(() => {
      if (!cancelled) iconRefs.current[current.id]?.startAnimation();
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [current.id, reducedFrame]);

  return (
    <div ref={rootRef} className="@container h-full w-full bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[2cqw]" aria-label="Booking form save status">
        <div className="flex items-baseline justify-between gap-[2cqw] border-b border-rail pb-[1cqw]">
          <h2 className="display text-[5.2cqw] leading-none">Booking form</h2>
          <p className="shrink-0 text-[2.9cqw] font-semibold leading-none text-steel">Friday 19:30</p>
        </div>

        <div className="mt-[2cqw] flex items-center gap-[2.2cqw]">
          <div className={`flex size-[13cqw] shrink-0 items-center justify-center rounded-[1.7cqw] border ${current.id === "offline" || current.id === "email" ? "border-ink bg-paper" : "border-rail bg-paper"}`}>
            <ActiveIcon
              key={current.id}
              ref={(instance: LoaderCircleIconHandle | null) => {
                iconRefs.current[current.id] = instance;
              }}
              aria-hidden="true"
              size={24}
              className="w-[8cqw] [&_svg]:h-auto [&_svg]:w-full"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[3cqw] font-semibold leading-none text-steel">Table for two</p>
            <p role="status" aria-live="polite" className="mt-[0.9cqw] text-[4cqw] font-bold leading-[1.08]">
              {current.words}
            </p>
          </div>
        </div>

        <ol className="mt-auto flex items-end justify-between gap-[0.5cqw] border-t border-rail pt-[1.3cqw]">
          {statuses.map((status, index) => {
            const active = index === displayIndex;
            const done = index < displayIndex;
            const Icon = status.Icon;
            return (
              <li key={status.id} aria-current={active ? "step" : undefined} className="flex min-w-0 flex-col items-center gap-[0.45cqw]">
                <span
                  className={`flex size-[7cqw] items-center justify-center rounded-full border ${
                    active ? "border-ink bg-ink text-paper" : done ? "border-ink bg-white text-ink" : "border-rail bg-white text-steel"
                  }`}
                >
                  <Icon aria-hidden="true" size={20} className="w-[4.8cqw] [&_svg]:h-auto [&_svg]:w-full" />
                </span>
                <span className="text-[2.55cqw] font-semibold leading-none text-steel">{index + 1}</span>
                <span className="sr-only">{status.label}</span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
