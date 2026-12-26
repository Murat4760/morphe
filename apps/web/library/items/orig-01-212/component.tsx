"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import "./occasion-table-preview.css";

type ExtraId = "candle" | "flowers" | "card" | "highchair";
type Extra = { id: ExtraId; label: string; price: number };

export type OccasionTablePreviewProps = {
  prices?: Partial<Record<ExtraId, number>>;
  currency?: string;
  locale?: string;
  autoDemo?: boolean;
  className?: string;
};

const labels: Record<ExtraId, string> = { candle: "Candle", flowers: "Flowers", card: "Birthday card", highchair: "High chair" };
const order: ExtraId[] = ["candle", "flowers", "card", "highchair"];

export default function OccasionTablePreview({ prices = {}, currency = "GBP", locale = "en-GB", autoDemo = false, className = "" }: OccasionTablePreviewProps) {
  const touched = useRef(false);
  const [on, setOn] = useState<Record<ExtraId, boolean>>({ candle: false, flowers: false, card: false, highchair: false });
  const [note, setNote] = useState("No requests yet.");
  const money = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }), [currency, locale]);
  const extras = useMemo(() => order.map((id) => ({ id, label: labels[id], price: prices[id] ?? (id === "flowers" ? 6 : id === "card" ? 3 : 0) })), [prices]);

  const choose = (id: ExtraId, automatic = false) => {
    if (!automatic) touched.current = true;
    setOn((current) => ({ ...current, [id]: !current[id] }));
  };

  useEffect(() => {
    const chosen = extras.filter((extra) => on[extra.id]);
    if (!chosen.length) {
      setNote("No requests yet.");
      return;
    }
    const paid = chosen.filter((extra) => extra.price > 0);
    const total = paid.reduce((sum, extra) => sum + extra.price, 0);
    setNote(`${chosen.map((extra) => extra.label.toLowerCase()).join(" + ")}${paid.length ? ` · paid: ${paid.map((extra) => extra.label.toLowerCase()).join(", ")} · ${money.format(total)}` : " · no charge"}`);
  }, [extras, money, on]);

  useEffect(() => {
    if (!autoDemo) return undefined;
    const timers = [
      window.setTimeout(() => !touched.current && choose("candle", true), 520),
      window.setTimeout(() => !touched.current && choose("flowers", true), 1080),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo]);

  return (
    <section className={`otp ${className}`.trim()} aria-label="Occasion table preview">
      <div className="otp-frame">
        <svg className="otp-art" viewBox="0 0 320 72" role="img" aria-label="Drawn restaurant table with selected occasion extras">
          <g className="otp-base">
            <path d="M105 31h110l-9 29H114z" /><path d="M122 60h76M96 68h128" />
            <path d="M78 37c-9 0-15 6-15 14v12m177-26c9 0 15 6 15 14v12" />
            <circle cx="160" cy="28" r="10" /><path d="M139 42h42" />
          </g>
          {on.candle && <g className="otp-extra otp-candle" key="candle"><path d="M126 14v17" /><path d="M126 7c4 4 3 7 0 8-3-1-4-4 0-8z" /><path d="M121 31h10" /></g>}
          {on.flowers && <g className="otp-extra otp-flowers" key="flowers"><path d="M194 18v17" /><circle cx="194" cy="12" r="3" /><circle cx="188" cy="16" r="3" /><circle cx="200" cy="16" r="3" /><path d="M188 35h12l-2-12h-8z" /></g>}
          {on.card && <g className="otp-extra otp-card" key="card"><path d="M151 40h25v17h-25z" /><path d="M151 40l12 9 13-9" /></g>}
          {on.highchair && <g className="otp-extra otp-chair" key="highchair"><path d="M267 21h20v17h-20zM270 38l-5 22m17-22 5 22M267 47h20" /></g>}
        </svg>
        <p className="otp-note" aria-live="polite">{note}</p>
        <div className="otp-grid">
          {extras.map((extra) => (
            <button aria-checked={on[extra.id]} className="otp-switch" data-on={on[extra.id]} key={extra.id} onClick={() => choose(extra.id)} role="switch" type="button">
              <span className="otp-track" aria-hidden="true"><span /></span>
              <span className="otp-label">{extra.label}</span>
              <span className="otp-price">{extra.price ? money.format(extra.price) : "free"}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
