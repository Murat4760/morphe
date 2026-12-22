"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { IconButtonGroup, type ToolItem } from "./component";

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

const Icon = ({ children }: { children: ReactNode }) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const icons = {
  grid: (
    <Icon>
      <path d="M4 4h16v16H4zM4 9.5h16M4 15h16M9.5 4v16M15 4v16" />
    </Icon>
  ),
  warm: (
    <Icon>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.8 4.8l1.4 1.4M17.8 17.8l1.4 1.4M2.5 12h2M19.5 12h2M4.8 19.2l1.4-1.4M17.8 6.2l1.4-1.4" />
    </Icon>
  ),
  wide: (
    <Icon>
      <rect x="3.5" y="6" width="17" height="12" rx="1.5" />
      <path d="M7 10h4M7 14h7" />
    </Icon>
  ),
  square: (
    <Icon>
      <rect x="5" y="5" width="14" height="14" rx="1.5" />
      <path d="M8.5 10h4M8.5 14h5" />
    </Icon>
  ),
};

const groups: ToolItem[][] = [
  [
    { id: "grid", label: "Grid overlay", icon: icons.grid },
    { id: "warm", label: "Warm light", icon: icons.warm },
  ],
  [
    { id: "crop-wide", label: "Wide crop", icon: icons.wide, exclusive: "crop" },
    { id: "crop-square", label: "Square crop", icon: icons.square, exclusive: "crop" },
  ],
];

const flat = groups.flat();

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [pressed, setPressed] = useState<Record<string, boolean>>({ grid: true, "crop-wide": true });

  const toggle = useCallback((id: string, on: boolean) => {
    setPressed((current) => {
      const exclusive = flat.find((item) => item.id === id)?.exclusive;
      const next = { ...current };
      if (exclusive) flat.filter((item) => item.exclusive === exclusive).forEach((item) => {
        next[item.id] = false;
      });
      next[id] = exclusive ? true : on;
      return next;
    });
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => toggle("warm", true), 750),
      window.setTimeout(() => toggle("crop-square", true), 3100),
      window.setTimeout(() => toggle("crop-wide", true), 4700),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced, toggle]);

  const square = Boolean(pressed["crop-square"]);

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4cqw] pb-[20cqw] pt-[3cqw] text-ink">
      <style>{`
        .photo-tools-demo.fd-ibg {
          --i-b: 10cqw; --i-ic: 5cqw; --i-bg: var(--color-white); --i-fg: var(--color-ink); --i-mut: var(--color-steel);
          --i-hover: var(--color-paper); --i-on: var(--color-plate); --i-on-fg: var(--color-ink); --i-line: var(--color-rail); --i-ring: var(--color-ink);
          --i-tip-bg: var(--color-ink); --i-tip-fg: var(--color-paper); font-family: var(--font-sans); font-size: 3.6cqw;
        }
        .photo-tools-demo .fd-ibg-bar { gap: 1.2cqw; padding: 1.1cqw; border-radius: 3.4cqw; }
        .photo-tools-demo .fd-ibg-group { gap: 0.7cqw; }
        .photo-tools-demo .fd-ibg-sep { height: 5.6cqw; margin: 0 1cqw 0 1.3cqw; }
        .photo-tools-demo .fd-ibg-tip { gap: 1.7cqw; padding: 1.3cqw 1.7cqw; border-radius: 1.8cqw; font-size: 3.3cqw; }
        .photo-tools-demo .fd-ibg-tip kbd { font-size: 2.9cqw; }
      `}</style>
      <div className="shelf w-[90cqw] p-[3cqw]">
        <div className="flex items-center justify-end gap-[2cqw]">
          <p className="text-[3.8cqw] leading-none text-steel">Dessert card</p>
        </div>
        <div className="mt-[3cqw] flex items-center gap-[3cqw]">
          <div className="relative w-[25cqw] shrink-0 overflow-hidden rounded-[2.2cqw] border border-rail bg-paper" style={{ aspectRatio: square ? "1 / 1" : "4 / 3" }}>
            <img
              alt="Two pieces of pistachio baklava"
              className="h-full w-full object-cover transition-[filter] duration-300"
              decoding="async"
              height="900"
              src="/library/samples/04.webp"
              style={{ filter: pressed.warm ? "sepia(0.2) saturate(1.08)" : "none" }}
              width="1200"
            />
            {pressed.grid && (
              <span aria-hidden="true" className="absolute inset-0 opacity-45 [background-image:linear-gradient(to_right,rgba(255,255,255,.75)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.75)_1px,transparent_1px)] [background-size:33.4%_33.4%]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="display text-[5.8cqw] leading-none">Pistachio baklava</p>
            <p className="mb-[2.2cqw] mt-[1.2cqw] text-[4cqw] leading-snug text-steel">Adjust the photo before tonight’s menu goes out.</p>
            <IconButtonGroup
              aria-label="Photo tools"
              className="photo-tools-demo"
              groups={groups}
              onToggle={toggle}
              pressed={pressed}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
