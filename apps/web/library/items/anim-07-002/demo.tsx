"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import {
  ArrowDownIcon,
  ArrowLongRightIcon,
  ArrowPathIcon,
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  ArrowUpRightIcon,
  ChevronDoubleDownIcon,
  ChevronDownIcon,
  type ArrowRightIconHandle,
} from "./component";

type IconHandle = ArrowRightIconHandle;

type NavLink = {
  id: string;
  label: string;
  Icon: typeof ArrowRightIcon;
};

const links: NavLink[] = [
  { id: "menu", label: "Tonight's menu", Icon: ArrowRightIcon },
  { id: "book", label: "Book a table", Icon: ArrowLongRightIcon },
  { id: "pdf", label: "Menu to keep", Icon: ArrowDownIcon },
  { id: "map", label: "Directions", Icon: ArrowTopRightOnSquareIcon },
  { id: "roof", label: "Roof terrace", Icon: ArrowUpRightIcon },
  { id: "again", label: "Order again", Icon: ArrowPathIcon },
];

const cues: NavLink[] = [
  { id: "below", label: "Menu below", Icon: ChevronDownIcon },
  { id: "end", label: "Desserts at the end", Icon: ChevronDoubleDownIcon },
];

const sequence = [...links, ...cues].map((link) => link.id);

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
  const [picked, setPicked] = useState(links[0]);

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
      }, 550);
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

  return (
    <div ref={rootRef} className="@container h-full w-full bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[2cqw]" aria-label="Site links">
        <div className="flex items-baseline justify-between gap-[2cqw] border-b border-rail pb-[1.1cqw]">
          <h2 className="display text-[5.2cqw] leading-none">Getting around</h2>
          <p role="status" className="shrink-0 truncate text-[3cqw] font-semibold leading-none text-steel">{picked.label}</p>
        </div>

        <div className="flex flex-1 flex-col justify-evenly">
        <nav aria-label="Site links">
          <ul className="grid grid-cols-3 gap-[1.2cqw]">
            {links.map(({ id, label, Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  className={`flex h-[12.5cqw] w-full flex-col items-center justify-center gap-[0.6cqw] rounded-[1.2cqw] border px-[0.6cqw] text-center transition-colors duration-150 ease-out active:scale-[0.96] ${
                    picked.id === id || activeId === id ? "border-ink bg-white" : "border-rail bg-white hover:border-ink"
                  }`}
                  onClick={() => setPicked({ id, label, Icon })}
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
                    size={24}
                    className="w-[6.5cqw] shrink-0 [&_svg]:h-auto [&_svg]:w-full"
                  />
                  <span className="max-w-full text-[3cqw] font-semibold leading-tight">{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex gap-[1.2cqw]">
          {cues.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`flex min-h-11 flex-1 items-center justify-center gap-[1cqw] rounded-[1.2cqw] border px-[1cqw] transition-colors duration-150 ease-out active:scale-[0.97] ${
                activeId === id ? "border-ink bg-white" : "border-rail bg-white hover:border-ink"
              }`}
              onClick={() => setPicked({ id, label, Icon })}
              onMouseEnter={() => start(id)}
              onMouseLeave={() => stop(id)}
              onFocus={() => start(id)}
              onBlur={() => stop(id)}
            >
              <span className="truncate text-[3cqw] font-semibold leading-none">{label}</span>
              <Icon
                ref={(instance: IconHandle | null) => {
                  iconRefs.current[id] = instance;
                }}
                aria-hidden="true"
                size={20}
                className="w-[4.5cqw] shrink-0 [&_svg]:h-auto [&_svg]:w-full"
              />
            </button>
          ))}
        </div>
        </div>
      </section>
    </div>
  );
}
