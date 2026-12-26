"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import "./ordering-paused-panel.css";

export type OrderingMenuItem = {
  id: string;
  name: string;
  note?: string;
  priceCents: number;
};

type OrderingPausedPanelProps = {
  menuItems: OrderingMenuItem[];
  reason: string;
  pausedUntil?: string | number | Date;
  pauseForSeconds?: number;
  phoneLabel: string;
  phoneHref: string;
  title?: string;
  orderLabel?: string;
  currency?: string;
  locale?: string;
  onOrder?: () => void;
  className?: string;
};

function parseTarget(value: string | number | Date | undefined) {
  if (value === undefined) return null;
  if (value instanceof Date) {
    const time = value.getTime();
    return Number.isFinite(time) ? time : null;
  }
  const time = typeof value === "number" ? value : new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function OrderingPausedPanel({
  menuItems,
  reason,
  pausedUntil,
  pauseForSeconds,
  phoneLabel,
  phoneHref,
  title = "Order for collection",
  orderLabel = "Start an order",
  currency = "GBP",
  locale = "en-GB",
  onOrder,
  className = "",
}: OrderingPausedPanelProps) {
  const [timedTarget, setTimedTarget] = useState<number | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const wasPaused = useRef<boolean | null>(null);

  useEffect(() => {
    if (pauseForSeconds === undefined) {
      setTimedTarget(null);
      return undefined;
    }
    setTimedTarget(Date.now() + Math.max(0, pauseForSeconds) * 1000);
    return undefined;
  }, [pauseForSeconds]);

  useEffect(() => {
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(interval);
  }, []);

  const target = pauseForSeconds !== undefined ? timedTarget : parseTarget(pausedUntil);
  const paused = pauseForSeconds !== undefined && timedTarget === null ? true : target === null || now === null ? true : target > now;

  useEffect(() => {
    if (wasPaused.current === true && !paused) setAnnouncement("Online ordering is back.");
    if (wasPaused.current === false && paused) setAnnouncement("Online ordering is paused.");
    wasPaused.current = paused;
  }, [paused]);

  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [currency, locale],
  );
  const timeFormat = useMemo(
    () => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false }),
    [locale],
  );
  const dayTimeFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    [locale],
  );

  const returnText = (() => {
    if (!target) return "Return time to confirm";
    const targetDate = new Date(target);
    const nowDate = new Date(now ?? Date.now());
    const formatted = sameDay(targetDate, nowDate) ? timeFormat.format(targetDate) : dayTimeFormat.format(targetDate);
    return `Back around ${formatted}`;
  })();

  return (
    <section className={`opp ${className}`.trim()} aria-label={title}>
      <div className="opp-card">
        <header className="opp-header">
          <div>
            <p className="opp-kicker">Tonight</p>
            <h2>{title}</h2>
          </div>
          <span className="opp-state" data-paused={paused ? "true" : "false"}>
            {paused ? "Ordering paused" : "Ordering open"}
          </span>
        </header>

        <ul className="opp-menu" aria-label="Menu items still available to read">
          {menuItems.map((item) => (
            <li key={item.id}>
              <span className="opp-item-text">
                <strong>{item.name}</strong>
                {item.note && <small>{item.note}</small>}
              </span>
              <span className="opp-price">{money.format(item.priceCents / 100)}</span>
            </li>
          ))}
        </ul>

        <div className="opp-action-region">
          {paused ? (
            <div className="opp-paused" key="paused">
              <span className="opp-pause-icon" aria-hidden="true">
                <i />
                <i />
              </span>
              <div className="opp-paused-copy">
                <h3>Online ordering is off</h3>
                <p>{reason}</p>
                <p className="opp-return">{returnText}</p>
              </div>
              <a className="opp-phone" href={phoneHref}>
                <span>Call instead</span>
                <strong>{phoneLabel}</strong>
              </a>
            </div>
          ) : (
            <div className="opp-ready" key="ready">
              <div>
                <h3>Online ordering is back</h3>
                <p>The menu above is ready for collection orders.</p>
              </div>
              <button type="button" className="opp-order" onClick={onOrder}>
                {orderLabel}
              </button>
            </div>
          )}
        </div>
        <p className="opp-sr-only" role="status">
          {announcement}
        </p>
      </div>
    </section>
  );
}
