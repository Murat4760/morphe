"use client";

import { ArrowRight, CalendarCheck } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import BoardingPass, { type Flight } from "./component";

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

const booking: Flight = {
  airline: "Dinner reservation",
  number: "R-204",
  from: { code: "19:30", city: "Arrival", time: "19:30" },
  to: { code: "22:00", city: "Kitchen closes", time: "22:00" },
  date: "Fri, 9 Jan",
  gate: "4",
  boards: "19:30",
  seat: "T12",
  group: "Patio",
  passenger: "Sam Lee",
  status: "on-time",
  note: "Sample booking · reference only",
};

const updates: Flight[] = [
  booking,
  {
    ...booking,
    gate: "5",
    seat: "T08",
    group: "Window",
    status: "gate-change",
  },
  {
    ...booking,
    gate: "5",
    boards: "19:45",
    seat: "T08",
    group: "Window",
    from: { code: "19:45", city: "Arrival", time: "19:45" },
    status: "delayed",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => setStep(1), 900),
      window.setTimeout(() => setStep(2), 2300),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  if (reduced === null) return <div ref={rootRef} className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .pass-demo .p-5 {
          padding: 2.2cqw;
        }
        .pass-demo .p-5:first-child > div:first-child {
          gap: 2cqw;
        }
        .pass-demo .p-5:first-child > div:first-child > p {
          gap: 1.5cqw;
          font-size: 3.6cqw;
          line-height: 1.2;
        }
        .pass-demo .p-5:first-child > div:first-child > p > span:first-child {
          width: 5cqw;
          height: 5cqw;
        }
        .pass-demo .p-5:first-child > div:first-child > span {
          height: 5cqw;
          padding-inline: 2cqw;
          font-size: 2.9cqw;
        }
        .pass-demo .mt-5.flex {
          margin-top: 2.2cqw;
        }
        .pass-demo .text-4xl {
          font-size: 7cqw;
          line-height: 1;
        }
        .pass-demo .text-xs {
          font-size: 2.9cqw;
          line-height: 1.3;
        }
        .pass-demo .mb-5 {
          margin-bottom: 3.2cqw;
        }
        .pass-demo .grid {
          margin-top: 2cqw;
          gap: 1.8cqw;
        }
        .pass-demo .grid div > p:first-child {
          font-size: 2.7cqw;
          line-height: 1.2;
        }
        .pass-demo .grid div > span {
          font-size: 3.35cqw;
          line-height: 1.15;
        }
        .pass-demo .grid div > div {
          height: 2.6cqw;
          margin-top: 0.3cqw;
        }
        .pass-demo .grid div > div p {
          font-size: 2.5cqw;
          line-height: 1.2;
        }
        .pass-demo .h-4 {
          height: 3.8cqw;
          margin-top: 1cqw;
        }
        .pass-demo .h-4 p {
          font-size: 2.85cqw;
          line-height: 1.3;
        }
        .pass-demo svg {
          width: 3cqw;
          height: 3cqw;
        }
        .pass-demo .flex.items-center.gap-4 {
          gap: 2.5cqw;
        }
        .pass-demo .flex.items-center.gap-4 svg {
          width: 100%;
          height: 5.5cqw;
        }
        .pass-demo .flex.items-center.gap-4 p:first-child {
          font-size: 2.7cqw;
          line-height: 1.2;
        }
        .pass-demo .flex.items-center.gap-4 p:nth-child(2) {
          font-size: 3.4cqw;
          line-height: 1.2;
        }
        .pass-demo .flex.items-center.gap-4 p:last-child {
          margin-top: 0.7cqw;
          font-size: 2.6cqw;
          line-height: 1.2;
        }
        @container (max-width: 400px) {
          .pass-demo .p-5 {
            padding: 1.7cqw;
          }
          .pass-demo .mb-5 {
            margin-bottom: 1.4cqw;
          }
          .pass-demo .grid div > span {
            display: flex;
          }
          .pass-demo .grid div > div {
            height: 2.1cqw;
            margin-top: 0.2cqw;
          }
          .pass-demo .h-4 {
            height: 3cqw;
            margin-top: 0.7cqw;
          }
          .pass-demo .flex.items-center.gap-4 svg {
            height: 4.4cqw;
          }
        }
      `}</style>
      <div className="flex h-full w-full items-start justify-center px-[3cqw] pb-[20cqw] pt-[1.5cqw]">
        <BoardingPass
          className="pass-demo w-[91cqw] max-w-none"
          flight={updates[step]}
          icon={<CalendarCheck aria-hidden className="size-3.5" />}
          journeyIcon={<ArrowRight aria-hidden className="size-3.5 text-zinc-400" />}
          labels={{
            gate: "Guests",
            boards: "Time",
            seat: "Table",
            group: "Area",
            passenger: "Booked by",
          }}
          statusLabels={{
            "on-time": "Booked",
            "gate-change": "Table moved",
            delayed: "Later time",
          }}
        />
      </div>
    </div>
  );
}
