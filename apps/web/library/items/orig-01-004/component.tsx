"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

type CancellationWindowBarProps = {
  now: Date;
  bookingAt: Date;
  freeCancelHours: number;
  feeAmount: number;
  currency: string;
  className?: string;
};

const hourMs = 60 * 60 * 1000;
const weekdayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long" });
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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

function momentText(date: Date) {
  return `${timeFormat.format(date)} on ${weekdayFormat.format(date)}`;
}

export default function CancellationWindowBar({
  now,
  bookingAt,
  freeCancelHours,
  feeAmount,
  currency,
  className = "",
}: CancellationWindowBarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const freeRef = useRef<HTMLDivElement>(null);
  const lateRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);

  const start = now.getTime();
  const end = bookingAt.getTime();
  const total = Math.max(1, end - start);
  const deadlineTime = end - Math.max(0, freeCancelHours) * hourMs;
  const freeEnd = Math.min(end, Math.max(start, deadlineTime));
  const freeRatio = (freeEnd - start) / total;
  const lateRatio = 1 - freeRatio;
  const deadline = new Date(deadlineTime);
  const money = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: feeAmount % 1 ? 2 : 0,
  }).format(feeAmount);
  const freeIsOpen = deadlineTime > start && end > start;
  const signature = `${start}:${end}:${freeCancelHours}:${feeAmount}:${currency}`;

  useEffect(() => {
    if (reduced !== false) return undefined;
    const animations: Animation[] = [];
    if (freeRef.current) {
      animations.push(
        freeRef.current.animate(
          [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
          { duration: 760, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
        ),
      );
    }
    if (lateRef.current) {
      animations.push(
        lateRef.current.animate(
          [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
          {
            duration: 700,
            delay: 260,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        ),
      );
    }
    if (markerRef.current) {
      animations.push(
        markerRef.current.animate(
          [{ opacity: 0, transform: "translateX(-1.15em)" }, { opacity: 1, transform: "translateX(0)" }],
          {
            duration: 820,
            delay: 80,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        ),
      );
    }
    return () => animations.forEach((animation) => animation.cancel());
  }, [reduced, signature]);

  return (
    <div ref={rootRef} className={className} data-cancellation-deadline={deadline.toISOString()}>
      <div className="flex items-start justify-between gap-[1em]">
        <p className="text-[0.72em] font-semibold uppercase tracking-[0.06em] text-steel">Cancellation</p>
        <p className="whitespace-nowrap text-right text-[0.78em] font-semibold leading-tight tabular-nums">
          Booking {weekdayFormat.format(bookingAt)} {timeFormat.format(bookingAt)}
        </p>
      </div>

      <div className="mt-[0.7em] pl-[1.15em]" aria-hidden="true">
        <div className="relative h-[2.9em]">
          <div ref={markerRef} className="absolute bottom-0 left-0 top-0 z-10 w-[2.6em]">
            <span className="absolute left-0 top-0 text-[0.72em] font-semibold uppercase leading-none tracking-[0.05em] text-steel">
              Now
            </span>
            <span className="absolute bottom-0 left-0 top-[1.1em] w-[0.12em] rounded-full bg-ink" />
          </div>
          <span className="absolute right-0 top-0 text-[0.72em] font-semibold uppercase leading-none tracking-[0.05em] text-steel">
            Booking
          </span>
          <div className="absolute bottom-0 left-0 right-0 flex h-[1.35em] overflow-hidden rounded-[0.35em] border border-ink bg-rail/35">
            {freeRatio > 0.001 && (
              <div
                ref={freeRef}
                className="flex min-w-0 origin-left items-center overflow-hidden bg-plate px-[0.45em] text-[0.76em] font-semibold leading-none text-ink"
                style={{ width: `${freeRatio * 100}%` }}
              >
                <span className="truncate">Free cancel</span>
              </div>
            )}
            {lateRatio > 0.001 && (
              <div
                ref={lateRef}
                className="flex min-w-0 flex-1 origin-left items-center justify-end overflow-hidden bg-ink px-[0.45em] text-[0.76em] font-semibold leading-none text-paper"
              >
                <span className="truncate">{money} fee</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-[0.65em] text-[0.82em] leading-snug text-ink">
        {freeIsOpen
          ? `Cancel free before ${momentText(deadline)}. After that, the late fee is ${money}.`
          : `The free cancellation time has passed. The late fee is ${money}.`}
      </p>
    </div>
  );
}
