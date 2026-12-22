"use client";

import { useId } from "react";

import "./chalk-lettering-title.css";

export type ChalkLetteringTitleProps = {
  title: string;
  eyebrow?: string;
  note?: string;
  detail?: string;
  className?: string;
};

export default function ChalkLetteringTitle({
  title,
  eyebrow = "Chalkboard",
  note,
  detail,
  className = "",
}: ChalkLetteringTitleProps) {
  const filterId = `chalk-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <section className={`clt ${className}`.trim()} aria-label={eyebrow}>
      <svg className="clt__defs" aria-hidden="true" focusable="false" width="0" height="0">
        <filter id={filterId} x="-8%" y="-14%" width="116%" height="128%">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed="17" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.1" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.1 0 0 0 0.15"
            result="pinholes"
          />
          <feComposite in="rough" in2="pinholes" operator="in" />
        </filter>
      </svg>

      <div className="clt__board">
        <div className="clt__headline">
          <p className="clt__eyebrow">{eyebrow}</p>
          <div className="clt__titleWrap">
            <span className="clt__smudge" aria-hidden="true" />
            <h2 className="clt__title" style={{ filter: `url(#${filterId})` }}>
              {title}
            </h2>
          </div>
        </div>

        {note && <p className="clt__note">{note}</p>}
        {detail && <p className="clt__detail">{detail}</p>}
      </div>
    </section>
  );
}
