"use client";

import { useEffect, useRef, useState, type ComponentType, type RefObject } from "react";
import {
  Cross,
  Slant,
  Sling,
  Spin,
  Squash,
  Squeeze,
  Turn,
  Twirl,
  type CommonBurgerProps,
} from "./index";
import "./burger-toggle-set.css";

type Variant = {
  name: string;
  Icon: ComponentType<CommonBurgerProps>;
};

const variants: Variant[] = [
  { name: "Spin", Icon: Spin },
  { name: "Squash", Icon: Squash },
  { name: "Twirl", Icon: Twirl },
  { name: "Slant", Icon: Slant },
  { name: "Squeeze", Icon: Squeeze },
  { name: "Turn", Icon: Turn },
  { name: "Sling", Icon: Sling },
  { name: "Cross", Icon: Cross },
];

function usePreviewReducedMotion(rootRef: RefObject<HTMLElement | null>) {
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

export default function BurgerToggleSet({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const [width, setWidth] = useState<number | null>(null);
  const [open, setOpen] = useState<boolean[]>(() => variants.map(() => false));

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = variants.map((_, index) => window.setTimeout(() => {
      setOpen((current) => current.map((value, item) => (item === index ? true : value)));
    }, 240 + index * 130));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  const scale = width ? Math.max(0.82, Math.min(1.65, width / 280)) : 1;
  const size = Math.max(24, Math.min(40, Math.round(28 * scale)));
  const duration = reduced ? 0 : 0.4;

  const update = (index: number, value: boolean) => {
    setOpen((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)));
  };

  return (
    <section ref={rootRef} className={`btg ${className}`.trim()} aria-label="Menu toggle styles">
      <div className="btg-grid">
        {variants.map(({ name, Icon }, index) => (
          <div className="btg-cell" key={name}>
            <Icon
              color="currentColor"
              direction={index % 2 ? "right" : "left"}
              distance="md"
              duration={duration}
              hideOutline={false}
              label={`${open[index] ? "Close" : "Open"} menu, ${name} style`}
              rounded
              size={size}
              toggle={() => update(index, !open[index])}
              toggled={open[index]}
            />
            <span>{name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
