"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import "./stroke-fill-text.css";

export type InkFillLink = {
  href: string;
  label: string;
  meta?: string;
  note?: string;
  fill?: string;
};

export interface InkFillLinksProps {
  links: readonly InkFillLink[];
  activeIndex?: number | null;
  ariaLabel?: string;
  className?: string;
}

export default function InkFillLinks({
  links,
  activeIndex = null,
  ariaLabel = "Menu sections",
  className = "",
}: InkFillLinksProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setSolid(media.matches && !root.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <nav
      ref={rootRef}
      aria-label={ariaLabel}
      className={`ink-fill-links${className ? ` ${className}` : ""}`}
      data-solid={solid ? "true" : undefined}
    >
      <ul className="sf-list">
        {links.map((link, index) => {
          const style = link.fill ? ({ "--sf-fill": link.fill } as CSSProperties) : undefined;
          return (
            <li key={`${link.href}-${link.label}`}>
              <a
                className="sf-host sf-row"
                href={link.href}
                aria-current={activeIndex === index ? "location" : undefined}
                style={style}
              >
                <span className="sf">{link.label}</span>
                {link.meta || link.note ? (
                  <span className="sf-meta num">
                    {link.meta}
                    {link.note ? <b>{link.note}</b> : null}
                  </span>
                ) : null}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
