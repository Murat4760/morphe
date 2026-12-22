"use client";

import { useState } from "react";
import LanguagePennants, { type LanguagePennantOption } from "./component";

const britainFlag = (
  <svg viewBox="0 0 60 30" aria-hidden="true">
    <rect width="60" height="30" fill="#012169" />
    <path d="M0 0l60 30M60 0L0 30" stroke="#ffffff" strokeWidth="6" />
    <path d="M0 0l60 30M60 0L0 30" stroke="#c8102e" strokeWidth="2" />
    <path d="M30 0v30M0 15h60" stroke="#ffffff" strokeWidth="10" />
    <path d="M30 0v30M0 15h60" stroke="#c8102e" strokeWidth="6" />
    <rect className="fp-edge" width="100%" height="100%" />
  </svg>
);

const turkiyeFlag = (
  <svg viewBox="0 0 30 20" aria-hidden="true">
    <rect width="30" height="20" fill="#e30a17" />
    <circle cx="10" cy="10" r="5" fill="#ffffff" />
    <circle cx="11.2" cy="10" r="4" fill="#e30a17" />
    <polygon
      fill="#ffffff"
      points="17.6,7.1 18.1,8.7 19.8,8.7 18.5,9.8 19,11.4 17.6,10.4 16.3,11.4 16.7,9.8 15.4,8.7 17.1,8.7"
    />
    <rect className="fp-edge" width="100%" height="100%" />
  </svg>
);

const options: LanguagePennantOption[] = [
  {
    value: "gb",
    name: "English",
    detail: "Britain, pounds",
    flag: britainFlag,
    lang: "en",
  },
  {
    value: "tr",
    name: "Türkçe",
    detail: "Türkiye, lira",
    flag: turkiyeFlag,
    lang: "tr",
  },
];

const captions = {
  gb: {
    menu: "English menu",
    fact: "Set lunch £24 · kitchen 12:00–22:30",
  },
  tr: {
    menu: "Türkçe menü",
    fact: "Öğle menüsü ₺780 · mutfak 12:00–22:30",
  },
};

export default function Demo() {
  const [site, setSite] = useState<keyof typeof captions>("gb");
  const [wind, setWind] = useState(true);
  const caption = captions[site];

  return (
    <div className="@container flex h-full w-full justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .pennant-demo {
          width: 88cqw;
          height: fit-content;
          margin-top: 3.5cqw;
          padding: 3cqw;
          display: grid;
          gap: 2.1cqw;
        }
        .pennant-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 3cqw;
        }
        .pennant-kicker {
          font-size: 2.8cqw;
          font-weight: 700;
          line-height: 1.1;
          color: var(--color-steel);
        }
        .pennant-title {
          margin-top: 0.5cqw;
          font-size: 5cqw;
          font-weight: 750;
          line-height: 1;
          letter-spacing: -0.02em;
        }
        .wind-toggle {
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          gap: 1.4cqw;
          padding: 0.8cqw 1.2cqw;
          border: 1px solid var(--color-rail);
          border-radius: 999px;
          font-size: 3.1cqw;
          font-weight: 650;
          line-height: 1;
          cursor: pointer;
          user-select: none;
        }
        .wind-toggle input {
          width: 1.8cqw;
          height: 1.8cqw;
          min-width: 12px;
          min-height: 12px;
          accent-color: var(--color-ink);
        }
        .pennant-demo .flag-picker {
          --fp-h: 5.2cqw;
          --fp-ring: var(--color-ink);
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 2cqw;
        }
        .pennant-demo .flag-picker [role="option"] {
          min-width: 0;
          min-height: max(44px, 12cqw);
          display: grid;
          grid-template-columns: 14cqw minmax(0, 1fr);
          align-items: center;
          gap: 1.5cqw;
          padding: 1.7cqw 1.4cqw 1.7cqw 2.1cqw;
          border: 1px solid var(--color-rail);
          background: var(--color-white);
          transition-property: border-color, background-color, box-shadow;
          transition-duration: 200ms;
        }
        .pennant-demo .flag-picker [role="option"]:hover {
          border-color: var(--color-steel);
        }
        .pennant-demo .flag-picker [aria-selected="true"] {
          border-color: var(--color-ink);
          background: var(--color-secondary);
          box-shadow: inset 0 0 0 1px var(--color-ink);
        }
        .pennant-demo .fp-text {
          min-width: 0;
          display: grid;
          gap: 0.5cqw;
        }
        .pennant-demo .fp-name {
          overflow: hidden;
          font-size: 3.5cqw;
          font-weight: 700;
          line-height: 1.05;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .pennant-demo .fp-where {
          overflow: hidden;
          color: var(--color-steel);
          font-size: 2.9cqw;
          line-height: 1.05;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .pennant-caption {
          border-top: 1px solid var(--color-rail);
          padding-top: 1.8cqw;
        }
        .pennant-caption strong {
          display: block;
          font-size: 3.7cqw;
          line-height: 1.1;
        }
        .pennant-caption span {
          display: block;
          margin-top: 0.6cqw;
          color: var(--color-steel);
          font-size: 3cqw;
          line-height: 1.15;
        }
        @media (prefers-reduced-motion: reduce) {
          .pennant-demo .flag-picker [role="option"] {
            transition-property: none;
          }
        }
      `}</style>
      <section className="pennant-demo shelf" aria-labelledby="pennant-title">
        <div className="pennant-top">
          <div>
            <p className="pennant-kicker">Neighbourhood kitchen</p>
            <h2 className="pennant-title" id="pennant-title">Menu language</h2>
          </div>
          <label className="wind-toggle">
            <input
              checked={wind}
              name="wind"
              onChange={(event) => setWind(event.target.checked)}
              type="checkbox"
            />
            Wind
          </label>
        </div>
        <LanguagePennants
          defaultValue="gb"
          describedBy="pennant-caption"
          label="Menu language"
          onChange={(value) => setSite(value === "tr" ? "tr" : "gb")}
          options={options}
          wind={wind}
        />
        <p className="pennant-caption" id="pennant-caption" aria-live="polite">
          <strong>{caption.menu}</strong>
          <span>{caption.fact}</span>
        </p>
      </section>
    </div>
  );
}
