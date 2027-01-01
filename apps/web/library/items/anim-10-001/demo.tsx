"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import {
  CalendarDaysIcon,
  MegaphoneIcon,
  MicVocalIcon,
  MusicIcon,
  QrCodeIcon,
  TicketCheckIcon,
  TicketIcon,
  TicketPercentIcon,
  TicketPlusIcon,
  type TicketIconHandle,
} from "./component";

type IconHandle = TicketIconHandle;

type Event = {
  id: string;
  label: string;
  detail: string;
  Icon: typeof TicketIcon;
};

const events: Event[] = [
  { id: "vinyl", label: "Vinyl club", detail: "Vinyl supper club, Fri 9 Jan, £45 a head", Icon: MusicIcon },
  { id: "openmic", label: "Open mic", detail: "Open mic night, Sat 10 Jan, free entry", Icon: MicVocalIcon },
  { id: "wine", label: "Wine dinner", detail: "Winemaker dinner, Thu 15 Jan, £60 a head", Icon: MegaphoneIcon },
  { id: "early", label: "Early bird", detail: "Early bird, two courses £19 before 18:30", Icon: TicketPercentIcon },
];

const sequence = ["vinyl", "openmic", "wine", "early", "ticket", "add", "check", "diary", "pass"];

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
  const iconRefs = useRef<Record<string, IconHandle | null>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [userInteracted, setUserInteracted] = useState(false);
  const [selected, setSelected] = useState(events[0]);
  const [seats, setSeats] = useState(2);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    if (reducedFrame !== false || userInteracted) return undefined;
    let step = 0;
    let startTimer = 0;
    let stopTimer = 0;
    const play = () => {
      if (step >= sequence.length) return;
      const id = sequence[step];
      setActiveId(id);
      iconRefs.current[id]?.startAnimation();
      stopTimer = window.setTimeout(() => {
        iconRefs.current[id]?.stopAnimation();
        setActiveId((current) => (current === id ? null : current));
        step += 1;
        if (step < sequence.length) startTimer = window.setTimeout(play, 20);
      }, 600);
    };
    startTimer = window.setTimeout(play, 250);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(stopTimer);
    };
  }, [reducedFrame, userInteracted]);

  const start = (id: string) => {
    setUserInteracted(true);
    setActiveId(id);
    iconRefs.current[id]?.startAnimation();
  };

  const stop = (id: string) => {
    iconRefs.current[id]?.stopAnimation();
    setActiveId((current) => (current === id ? null : current));
  };

  const iconClass = "w-[5cqw] shrink-0 [&_svg]:h-auto [&_svg]:w-full";

  return (
    <div ref={rootRef} className="@container h-full w-full bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[2cqw]" aria-label="Event bookings">
        <div className="flex items-baseline justify-between gap-[2cqw] border-b border-rail pb-[1.1cqw]">
          <h2 className="display text-[5.2cqw] leading-none">Book a night</h2>
          <p className="shrink-0 text-[3cqw] font-semibold leading-none text-steel">4 events</p>
        </div>

        <div className="flex flex-1 flex-col justify-evenly">
        <ul className="grid grid-cols-4 gap-[1.2cqw]">
          {events.map(({ id, label, detail, Icon }) => {
            const on = selected.id === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${label}, ${detail}`}
                  className={`flex min-h-11 w-full flex-col items-center justify-center gap-[0.6cqw] rounded-[1.2cqw] border px-[0.4cqw] py-[1cqw] text-center transition-colors duration-150 ease-out active:scale-[0.97] ${
                    on || activeId === id ? "border-ink bg-white" : "border-rail bg-white hover:border-ink"
                  }`}
                  onClick={() => {
                    setSelected({ id, label, detail, Icon });
                    setBooked(false);
                  }}
                  onMouseEnter={() => start(id)}
                  onMouseLeave={() => stop(id)}
                  onFocus={() => start(id)}
                  onBlur={() => stop(id)}
                >
                  <Icon
                    ref={(instance: IconHandle | null) => {
                      iconRefs.current[id] = instance;
                    }}
                    aria-hidden="true"
                    size={22}
                    className={iconClass}
                  />
                  <span className="max-w-full truncate text-[2.9cqw] font-bold leading-tight">{label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-stretch gap-[1.2cqw]">
          <button
            type="button"
            aria-label={`Add a seat, ${seats} seats now`}
            className={`flex min-h-11 min-w-11 items-center justify-center rounded-[1.2cqw] border transition-colors duration-150 ease-out active:scale-[0.96] ${
              activeId === "add" ? "border-ink" : "border-rail hover:border-ink"
            }`}
            onClick={() => {
              setSeats((count) => Math.min(8, count + 1));
              setBooked(false);
              iconRefs.current.add?.startAnimation();
            }}
            onMouseEnter={() => start("add")}
            onMouseLeave={() => stop("add")}
            onFocus={() => start("add")}
            onBlur={() => stop("add")}
          >
            <TicketPlusIcon
              ref={(instance: IconHandle | null) => {
                iconRefs.current.add = instance;
              }}
              aria-hidden="true"
              size={22}
              className={iconClass}
            />
          </button>
          <button
            type="button"
            className={`flex min-h-11 flex-1 items-center justify-center gap-[1.2cqw] rounded-[1.2cqw] border px-[1.2cqw] text-[3.3cqw] font-bold leading-none transition-colors duration-150 ease-out active:scale-[0.97] ${
              booked ? "border-ink bg-ink text-paper" : activeId === "check" ? "border-ink bg-white" : "border-ink bg-white hover:bg-paper"
            }`}
            onClick={() => {
              setBooked(true);
              iconRefs.current.check?.startAnimation();
            }}
            onMouseEnter={() => (booked ? start("check") : start("ticket"))}
            onMouseLeave={() => (booked ? stop("check") : stop("ticket"))}
            onFocus={() => (booked ? start("check") : start("ticket"))}
            onBlur={() => (booked ? stop("check") : stop("ticket"))}
          >
            {booked ? (
              <TicketCheckIcon
                ref={(instance: IconHandle | null) => {
                  iconRefs.current.check = instance;
                }}
                aria-hidden="true"
                size={20}
                className="w-[4.5cqw] [&_svg]:h-auto [&_svg]:w-full"
              />
            ) : (
              <TicketIcon
                ref={(instance: IconHandle | null) => {
                  iconRefs.current.ticket = instance;
                }}
                aria-hidden="true"
                size={20}
                className="w-[4.5cqw] [&_svg]:h-auto [&_svg]:w-full"
              />
            )}
            <span className="truncate">{booked ? "Booked" : `Book ${seats} seats`}</span>
          </button>
          <button
            type="button"
            aria-label="Add to diary"
            className={`flex min-h-11 min-w-11 items-center justify-center rounded-[1.2cqw] border transition-colors duration-150 ease-out active:scale-[0.96] ${
              activeId === "diary" ? "border-ink" : "border-rail hover:border-ink"
            }`}
            onMouseEnter={() => start("diary")}
            onMouseLeave={() => stop("diary")}
            onFocus={() => start("diary")}
            onBlur={() => stop("diary")}
          >
            <CalendarDaysIcon
              ref={(instance: IconHandle | null) => {
                iconRefs.current.diary = instance;
              }}
              aria-hidden="true"
              size={22}
              className={iconClass}
            />
          </button>
        </div>
        </div>

        <div className="border-t border-rail pt-[1.2cqw]">
          <div className="flex items-center gap-[1.2cqw]">
            <QrCodeIcon
              ref={(instance: IconHandle | null) => {
                iconRefs.current.pass = instance;
              }}
              aria-hidden="true"
              size={20}
              className="w-[4.5cqw] shrink-0 [&_svg]:h-auto [&_svg]:w-full"
            />
            <p role="status" className="min-w-0 flex-1 truncate text-[3cqw] leading-tight text-steel">
              {booked ? "Door pass sent, scan on arrival" : `${selected.detail}, ${seats} seats`}
            </p>
            <button
              type="button"
              aria-label="Show door pass"
              className="flex min-h-6 min-w-6 items-center justify-center text-[2.8cqw] font-semibold leading-none underline underline-offset-2"
              onMouseEnter={() => start("pass")}
              onMouseLeave={() => stop("pass")}
              onFocus={() => start("pass")}
              onBlur={() => stop("pass")}
            >
              Pass
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
