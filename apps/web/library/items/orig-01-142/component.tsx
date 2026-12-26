"use client";

import type { CSSProperties } from "react";

import "./quote-validity-card.css";

type QuoteValidityCardProps = {
  title?: string;
  total: number;
  currency: string;
  issuedIso: string;
  validUntilIso: string;
  todayIso: string;
  phone?: string;
  acceptLabel?: string;
  expiredLabel?: string;
  actionNote?: string;
  onAction?: (expired: boolean) => void;
  className?: string;
};

const dayMs = 24 * 60 * 60 * 1000;
const longDateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function parseIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function dayNumber(date: Date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayMs);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function QuoteValidityCard({
  title = "Catering quote",
  total,
  currency,
  issuedIso,
  validUntilIso,
  todayIso,
  phone,
  acceptLabel = "Accept quote",
  expiredLabel = "Ask for a new quote",
  actionNote,
  onAction,
  className = "",
}: QuoteValidityCardProps) {
  const issued = parseIsoDate(issuedIso);
  const validUntil = parseIsoDate(validUntilIso);
  const today = parseIsoDate(todayIso);

  if (!issued || !validUntil || !today || !Number.isFinite(total)) {
    return (
      <section className={`qvc ${className}`.trim()} aria-label="Quote validity">
        <div className="qvc__card">
          <p className="qvc__invalid">Quote dates or total are not valid.</p>
        </div>
      </section>
    );
  }

  const validityDays = Math.max(1, dayNumber(validUntil) - dayNumber(issued));
  const daysLeft = dayNumber(validUntil) - dayNumber(today);
  const measuredDaysLeft = clamp(daysLeft, 0, validityDays);
  const ratio = measuredDaysLeft / validityDays;
  const expired = daysLeft < 0;
  const closeToEnd = !expired && daysLeft <= 3;
  const state = expired ? "expired" : closeToEnd ? "ending" : "active";
  const statusText = expired
    ? "Expired"
    : daysLeft === 0
      ? "Last day"
      : closeToEnd
        ? "Last 3 days"
        : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`;
  const actionLabel = expired ? expiredLabel : acceptLabel;
  const money = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: Number.isInteger(total) ? 0 : 2,
  }).format(total);
  const note = actionNote ?? (phone ? `Call ${phone}` : "");

  return (
    <section className={`qvc ${className}`.trim()} aria-label="Quote validity" data-state={state}>
      <div className="qvc__card">
        <div className="qvc__topline">
          <p>{title}</p>
          <strong>{statusText}</strong>
        </div>

        <div className="qvc__total">
          <span>Total</span>
          <strong>{money}</strong>
        </div>

        <p className="qvc__date">
          Valid until <strong>{longDateFormat.format(validUntil)}</strong>
        </p>

        <div
          className="qvc__meter"
          role="meter"
          aria-label="Days left before this quote expires"
          aria-valuemin={0}
          aria-valuemax={validityDays}
          aria-valuenow={measuredDaysLeft}
          aria-valuetext={`${measuredDaysLeft} day${measuredDaysLeft === 1 ? "" : "s"} left`}
        >
          <span className="qvc__meter-fill" style={{ "--qvc-ratio": ratio } as CSSProperties} />
        </div>

        <div className="qvc__actions">
          <button type="button" onClick={() => onAction?.(expired)}>
            {actionLabel}
          </button>
          {note ? (
            <p className="qvc__note" aria-live="polite">
              {note}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
