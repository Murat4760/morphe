"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import DayEveningSwitch, { type DayEveningTheme } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const menus: Record<DayEveningTheme, { hours: string; dishes: Array<[string, string, string]> }> = {
  day: {
    hours: "Lunch 12:00–15:00",
    dishes: [
      ["Leek tart", "goat curd, chive oil", "£11"],
      ["Hake salad", "green beans, lemon", "£14"],
    ],
  },
  evening: {
    hours: "Dinner 17:30–22:00",
    dishes: [
      ["Lamb shoulder", "swede, mint sauce", "£19"],
      ["Chocolate tart", "sea salt, cream", "£9"],
    ],
  },
};

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const interruptedRef = useRef(false);
  const [theme, setTheme] = useState<DayEveningTheme>("day");

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interruptedRef.current) setTheme("evening");
      }, 1450),
      window.setTimeout(() => {
        if (!interruptedRef.current) setTheme("day");
      }, 4600),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reduced]);

  const interrupt = () => {
    interruptedRef.current = true;
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink" onKeyDownCapture={interrupt} onPointerDownCapture={interrupt}>
      <style>{`
        .des-demo-switch { border: 1px solid var(--color-rail); border-radius: 10px; }
        .des-demo-switch .des-toggle svg { width: 6.4cqw; height: 6.4cqw; }
        .des-demo-inner { padding: 2.2cqw; }
        .des-demo-kicker { margin: 0; color: var(--des-muted); font-size: 3cqw; font-weight: 700; line-height: 1.1; text-transform: uppercase; letter-spacing: .04em; }
        .des-demo-title { margin: .4cqw 0 0; font-size: 5.6cqw; font-weight: 800; letter-spacing: -.02em; line-height: 1.02; }
        .des-demo-nav { display: flex; gap: 2cqw; margin-top: 1cqw; color: var(--des-muted); font-size: 3.1cqw; font-weight: 650; line-height: 1.1; }
        .des-demo-mode { display: flex; align-items: center; gap: 1.8cqw; margin-top: 1.4cqw; font-size: 3.2cqw; line-height: 1.15; }
        .des-demo-mode strong { padding: .55cqw 1.5cqw; border: 1px solid var(--des-line); border-radius: 999px; font-size: 3.35cqw; line-height: 1; }
        .des-demo-mode span { color: var(--des-muted); font-variant-numeric: tabular-nums; }
        .des-demo-dishes { margin-top: 1.4cqw; border-top: 1px solid var(--des-line); }
        .des-demo-dish { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1.6cqw; padding: 1.15cqw 0; border-bottom: 1px solid var(--des-line); }
        .des-demo-dish strong { display: block; overflow: hidden; font-size: 3.65cqw; line-height: 1.1; text-overflow: ellipsis; white-space: nowrap; }
        .des-demo-dish small { display: block; overflow: hidden; margin-top: .45cqw; color: var(--des-muted); font-size: 2.9cqw; line-height: 1.1; text-overflow: ellipsis; white-space: nowrap; }
        .des-demo-dish span { align-self: start; font-size: 3.3cqw; font-weight: 750; font-variant-numeric: tabular-nums; line-height: 1.1; }
        .des-demo-foot { margin: .9cqw 0 0; color: var(--des-muted); font-size: 2.8cqw; line-height: 1.1; }
      `}</style>
      <DayEveningSwitch
        buttonClassName="end-[4cqw] top-[4cqw] h-[15.7cqw] w-[15.7cqw]"
        className="des-demo-switch mx-auto mt-[2cqw] h-[52cqw] w-[92cqw]"
        contentClassName="des-demo-inner"
        duration={800}
        onThemeChange={setTheme}
        theme={theme}
      >
        {(mode) => (
          <div className="flex h-full flex-col">
            <div className="pr-[18cqw]">
              <p className="des-demo-kicker">Kitchen menu</p>
              <h2 className="des-demo-title">Day and evening</h2>
              <nav aria-label="Restaurant sections" className="des-demo-nav">
                <span>Menu</span>
                <span>Hours</span>
                <span>Book</span>
              </nav>
            </div>
            <div className="des-demo-mode">
              <strong>{mode === "evening" ? "Evening" : "Day"}</strong>
              <span>{menus[mode].hours}</span>
            </div>
            <div className="des-demo-dishes">
              {menus[mode].dishes.map(([name, detail, price]) => (
                <div className="des-demo-dish" key={name}>
                  <div className="min-w-0">
                    <strong>{name}</strong>
                    <small>{detail}</small>
                  </div>
                  <span>{price}</span>
                </div>
              ))}
            </div>
            <p className="des-demo-foot">Allergies: call 000 000 0000</p>
          </div>
        )}
      </DayEveningSwitch>
    </div>
  );
}
