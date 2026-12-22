"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import KeycapButton from "./component";

const stageWidth = 560;
const stageHeight = 308;

const keyStyle = {
  "--key-w": "108px",
  "--key-h": "76px",
  "--key-ring": "#f2c200",
} as CSSProperties;

const dishes = [
  ["Wood-fired chicken", "£16"],
  ["Baked fish, lemon", "£18"],
] as const;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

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

function KeycapDemo({ reduced }: { reduced: boolean }) {
  const timersRef = useRef<number[]>([]);
  const [pressed, setPressed] = useState(false);
  const [open, setOpen] = useState(reduced);

  const stopDemo = useCallback(() => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
    setPressed(false);
  }, []);

  useEffect(() => {
    if (reduced) return undefined;
    const timers = [
      window.setTimeout(() => setPressed(true), 430),
      window.setTimeout(() => {
        setPressed(false);
        setOpen(true);
      }, 930),
    ];
    timersRef.current = timers;
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
      if (timersRef.current === timers) timersRef.current = [];
    };
  }, [reduced]);

  const handleClick = () => {
    stopDemo();
    setOpen((current) => !current);
  };

  return (
    <div className="keycap-demo flex h-full flex-col bg-paper p-[18px] text-ink" data-keycap-scope onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <style>{`
        .keycap-demo .keycap-top { align-content: space-between; place-items: start; padding: 9px 11px 8px; }
        .keycap-demo .keycap .leg { display: block; font-size: 30px; font-weight: 700; line-height: 1; }
        .keycap-demo .keycap .sub { display: block; font-size: 20px; font-weight: 650; letter-spacing: .04em; line-height: 1; text-transform: uppercase; opacity: .72; }
      `}</style>
      <div className="shelf flex h-full flex-col p-[18px]">
        <div className="flex items-start justify-between gap-[18px]">
          <div className="min-w-0 pt-[2px]">
            <h2 className="display text-[32px] leading-none">Dinner menu</h2>
            <p className="mt-[7px] text-[20px] leading-tight text-steel">Focus the key, then press M.</p>
          </div>
          <div className="shrink-0 rounded-[12px] bg-ink p-[9px]">
            <KeycapButton
              label={open ? "Close menu" : "Open menu"}
              legend="M"
              sub="Menu"
              shortcut="M"
              pressed={pressed}
              expanded={open}
              controls="keycap-demo-menu"
              style={keyStyle}
              onClick={handleClick}
            />
          </div>
        </div>
        <div className="mt-[14px] min-h-0 flex-1 rounded-[10px] border border-rail bg-white p-[12px]" id="keycap-demo-menu">
          {open ? (
            <div>
              <p className="text-[19px] font-semibold leading-none">Today</p>
              <ul className="mt-[8px] divide-y divide-rail">
                {dishes.map(([name, price]) => (
                  <li className="flex items-baseline justify-between gap-[12px] py-[6px] text-[22px] leading-none" key={name}>
                    <span className="min-w-0 font-medium">{name}</span>
                    <span className="shrink-0 tabular-nums text-steel">{price}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-center">
              <p className="text-[22px] font-medium leading-tight text-steel">Menu closed</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>{reduced !== null ? <KeycapDemo reduced={reduced} /> : null}</Stage>
    </div>
  );
}
