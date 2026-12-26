"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./folding-footer-columns.css";

export type FoldingFooterLink = {
  label: string;
  href: string;
};

export type FoldingFooterGroup = {
  id: string;
  title: string;
  links: FoldingFooterLink[];
};

type FoldingFooterColumnsProps = {
  groups: FoldingFooterGroup[];
  label?: string;
  defaultOpenId?: string;
  autoDemo?: boolean;
  className?: string;
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function FoldingFooterColumns({
  groups,
  label = "Footer links",
  defaultOpenId,
  autoDemo = false,
  className = "",
}: FoldingFooterColumnsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reactId = useId().replace(/:/g, "");
  const reduced = useStandaloneReducedMotion(rootRef);
  const firstId = groups[0]?.id;
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? firstId ?? null);
  const interruptedRef = useRef(false);

  useEffect(() => {
    if (!autoDemo || reduced !== false || groups.length < 2) return undefined;
    const timers = groups.slice(1, 3).map((group, index) =>
      window.setTimeout(
        () => {
          if (!interruptedRef.current) setOpenId(group.id);
        },
        620 + index * 1650,
      ),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, reduced, groups]);

  const toggleGroup = (id: string) => {
    interruptedRef.current = true;
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      ref={rootRef}
      className={`ffc ${className}`.trim()}
      aria-label={label}
      data-motion={reduced === false ? "full" : "reduced"}
    >
      <div className="ffc-inner">
        {groups.map((group) => {
          const open = openId === group.id;
          const panelId = `${reactId}-${group.id}-links`;
          return (
            <section className="ffc-group" data-open={open} key={group.id}>
              <h2 className="ffc-heading">{group.title}</h2>
              <button
                type="button"
                className="ffc-trigger"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => toggleGroup(group.id)}
              >
                <span>{group.title}</span>
                <span className="ffc-mark" aria-hidden="true">{open ? "−" : "+"}</span>
              </button>
              <div className="ffc-fold" data-open={open}>
                <ul className="ffc-links" id={panelId}>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
