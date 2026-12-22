"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { IconMorph, type IconMorphName } from "./component";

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

type ControlKey = "menu" | "bell" | "heart" | "plus";
type States = Record<ControlKey, boolean>;

const controls: Array<{ key: ControlKey; icon: IconMorphName; label: string; on: string; off: string }> = [
  { key: "menu", icon: "menu", label: "Menu", on: "Open", off: "Closed" },
  { key: "bell", icon: "bell", label: "Kitchen notes", on: "On", off: "Off" },
  { key: "heart", icon: "heart", label: "Save table", on: "Saved", off: "Save" },
  { key: "plus", icon: "plus", label: "Join waitlist", on: "Joined", off: "Join" },
];

const empty: States = { menu: false, bell: false, heart: false, plus: false };
const scenes: States[] = [
  empty,
  { ...empty, menu: true },
  { ...empty, bell: true },
  { ...empty, heart: true },
  { ...empty, plus: true },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState<States>(empty);
  const [automatic, setAutomatic] = useState(true);

  useEffect(() => {
    if (reducedFrame !== false || !automatic || step >= scenes.length - 1) return undefined;
    const timer = window.setTimeout(() => setStep((value) => Math.min(value + 1, scenes.length - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [reducedFrame, automatic, step]);

  const states = automatic ? scenes[step] : manual;
  const activeLabel = controls.find((control) => states[control.key]);

  return (
    <div
      ref={rootRef}
      className="@container h-full w-full overflow-hidden bg-paper text-ink"
      style={{
        "--duration-fast": "0.16s",
        "--ease-standard": "cubic-bezier(0.22, 1, 0.36, 1)",
        "--danger": "var(--color-destructive)",
      } as CSSProperties}
    >
      <div className="px-[3.5cqw] pt-[2.5cqw]">
        <section className="shelf mx-auto flex h-[52cqw] w-[93cqw] flex-col p-[3cqw]" aria-labelledby="morph-icons-title">
          <div className="flex items-baseline justify-between gap-[2cqw]">
            <h2 id="morph-icons-title" className="text-[5cqw] font-semibold leading-none">Table controls</h2>
            <p className="text-[3.8cqw] leading-none text-steel" aria-live="polite">
              {activeLabel ? `${activeLabel.label}: ${activeLabel.on}` : "Ready"}
            </p>
          </div>
          <div className="mt-[2.4cqw] grid flex-1 grid-cols-2 content-center gap-[2cqw]">
            {controls.map(({ key, icon, label, on, off }) => {
              const active = states[key];
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setAutomatic(false);
                    setManual((current) => ({ ...current, [key]: !current[key] }));
                  }}
                  className={`flex min-h-[14cqw] touch-manipulation items-center gap-[2cqw] rounded-[2cqw] border px-[2cqw] text-left transition-colors duration-150 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    active ? "border-ink bg-accent" : "border-rail bg-white"
                  }`}
                >
                  <IconMorph name={icon} state={active} size={34} className="size-[5.3cqw] shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate text-[4.3cqw] font-semibold leading-[1.1]">{label}</span>
                    <span className="mt-[0.7cqw] block text-[3.7cqw] leading-none text-steel">{active ? on : off}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
