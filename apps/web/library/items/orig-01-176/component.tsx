"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import "./chairs-up.css";

type ChairsUpClosedPageProps = {
  reopeningDate?: string;
  phone?: string;
  className?: string;
};

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function phoneHref(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

export default function ChairsUpClosedPage({
  reopeningDate,
  phone = "000 000 0000",
  className = "",
}: ChairsUpClosedPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState<"pending" | "animated" | "still">("pending");

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMotion(query.matches && !root.closest("[data-preview-item]") ? "still" : "animated");
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <section ref={rootRef} className={`cup ${className}`.trim()} data-motion={motion} aria-label="Closed status">
      <svg className="cup-room" viewBox="0 0 364 200" role="img" aria-label="A dining room with chairs upside down on tables">
        <rect className="cup-wall" x="0" y="0" width="364" height="200" />
        <rect className="cup-floor" x="0" y="128" width="364" height="72" />
        <path className="cup-floor-line" d="M0 128H364" />
        <path className="cup-floor-line cup-floor-soft" d="M28 166H336" />

        <g className="cup-window">
          <rect x="282" y="34" width="48" height="52" rx="3" />
          <path d="M306 34V86M282 60H330" />
        </g>

        <g className="cup-lamp">
          <path className="cup-lamp-cord" d="M240 0V26" />
          <path className="cup-lamp-shade" d="M222 49L234 25H246L258 49Z" />
          <circle className="cup-bulb" cx="240" cy="53" r="5" />
          <path className="cup-light-cone" d="M227 59L174 144H306L253 59Z" />
        </g>

        <g className="cup-table cup-table-one">
          <rect className="cup-table-top" x="45" y="129" width="104" height="13" rx="4" />
          <path className="cup-table-leg" d="M68 142L59 186M126 142L135 186" />
        </g>
        <g className="cup-table cup-table-two">
          <rect className="cup-table-top" x="213" y="129" width="104" height="13" rx="4" />
          <path className="cup-table-leg" d="M236 142L227 186M294 142L303 186" />
        </g>

        {[
          [73, 164, "one"],
          [119, 165, "two"],
          [241, 164, "three"],
          [287, 165, "four"],
        ].map(([x, y, name]) => (
          <g key={name} transform={`translate(${x} ${y})`} className={`cup-chair cup-chair-${name}`}>
            <g className="cup-chair-moving">
              <rect className="cup-chair-back" x="-9" y="-25" width="18" height="17" rx="3" />
              <rect className="cup-chair-seat" x="-12" y="-8" width="24" height="8" rx="3" />
              <path className="cup-chair-legs" d="M-8 0L-11 20M8 0L11 20M-10 12H10" />
            </g>
          </g>
        ))}

        <rect className="cup-dim" x="0" y="0" width="364" height="200" />
      </svg>

      <div className="cup-copy">
        <p className="cup-kicker">Closed for a short break</p>
        <h2>Chairs are up.</h2>
        <p className="cup-date">
          {reopeningDate ? `We reopen on ${reopeningDate}.` : "The reopening date is not set yet."}
        </p>
        <p className="cup-contact">
          Questions? Call <a href={phoneHref(phone)}>{phone}</a>
        </p>
      </div>
    </section>
  );
}
