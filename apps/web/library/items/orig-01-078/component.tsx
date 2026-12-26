"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

import "./basket-summary-bar.css";

export type BasketLine = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

type BasketSummaryBarProps = {
  lines?: BasketLine[];
  defaultLines?: BasketLine[];
  onChange?: (lines: BasketLine[]) => void;
  currency?: string;
  locale?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children?: ReactNode;
};

function cleanLines(lines: BasketLine[]) {
  return lines
    .filter((line) => line && line.id)
    .map((line) => ({
      ...line,
      quantity: Math.max(0, Math.round(line.quantity)),
    }))
    .filter((line) => line.quantity > 0);
}

export default function BasketSummaryBar({
  lines: controlledLines,
  defaultLines = [],
  onChange,
  currency = "GBP",
  locale = "en-GB",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className = "",
  children,
}: BasketSummaryBarProps) {
  const panelId = `${useId().replace(/:/g, "")}-lines`;
  const summaryRef = useRef<HTMLButtonElement>(null);
  const [innerLines, setInnerLines] = useState(() => cleanLines(defaultLines));
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [bumping, setBumping] = useState(false);
  const previousCount = useRef<number | null>(null);
  const previousLineCount = useRef(0);

  const controlled = controlledLines !== undefined;
  const openControlled = controlledOpen !== undefined;
  const cleanedControlled = useMemo(() => cleanLines(controlledLines ?? []), [controlledLines]);
  const lines = controlled ? cleanedControlled : innerLines;
  const open = openControlled ? Boolean(controlledOpen) : innerOpen;

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const formatter = useMemo(() => {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      });
    } catch {
      return new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "GBP",
        maximumFractionDigits: 2,
      });
    }
  }, [currency, locale]);
  const money = (value: number) => formatter.format(value);

  useEffect(() => {
    if (previousCount.current !== null && count > previousCount.current) {
      setBumping(true);
      const timer = window.setTimeout(() => setBumping(false), 280);
      previousCount.current = count;
      return () => window.clearTimeout(timer);
    }
    previousCount.current = count;
    return undefined;
  }, [count]);

  useEffect(() => {
    if (previousLineCount.current && lines.length < previousLineCount.current && count > 0) {
      summaryRef.current?.focus();
    }
    previousLineCount.current = lines.length;
  }, [count, lines.length]);

  const commit = (nextLines: BasketLine[]) => {
    const cleaned = cleanLines(nextLines);
    if (!controlled) setInnerLines(cleaned);
    onChange?.(cleaned);
  };

  const setOpen = (nextOpen: boolean) => {
    if (!openControlled) setInnerOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const changeQuantity = (id: string, delta: number) => {
    commit(
      lines.map((line) =>
        line.id === id ? { ...line, quantity: line.quantity + delta } : line,
      ),
    );
  };

  const summary = `${count} ${count === 1 ? "item" : "items"}, total ${money(total)}`;

  return (
    <section className={`bsb ${className}`.trim()} aria-label="Basket summary">
      <div className="bsb-content">{children}</div>
      {count > 0 && (
        <div className="bsb-dock">
          <button
            ref={summaryRef}
            type="button"
            className="bsb-bar"
            data-bump={bumping ? "true" : undefined}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={`Basket, ${summary}. ${open ? "Hide" : "Show"} order lines`}
            onClick={() => setOpen(!open)}
          >
            <span className="bsb-title">Basket</span>
            <span className="bsb-summary">
              <span>{count} {count === 1 ? "item" : "items"}</span>
              <span aria-hidden="true">·</span>
              <span>{money(total)}</span>
            </span>
            <svg className="bsb-chevron" data-open={open} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
              <path d="m4.5 11.25 4.5-4.5 4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="bsb-panel" id={panelId} hidden={!open} aria-label="Basket lines">
            <ul className="bsb-lines">
              {lines.map((line) => (
                <li className="bsb-line" key={line.id}>
                  <span className="bsb-line-name">{line.name}</span>
                  <span className="bsb-quantity" role="group" aria-label={`${line.quantity} in basket`}>
                    <button
                      type="button"
                      className="bsb-step"
                      aria-label={`One less ${line.name}`}
                      onClick={() => changeQuantity(line.id, -1)}
                    >
                      −
                    </button>
                    <span className="bsb-line-count" aria-hidden="true">{line.quantity}</span>
                    <button
                      type="button"
                      className="bsb-step"
                      aria-label={`One more ${line.name}`}
                      onClick={() => changeQuantity(line.id, 1)}
                    >
                      +
                    </button>
                  </span>
                  <span className="bsb-line-total">{money(line.price * line.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <span className="bsb-sr-only" role="status" aria-atomic="true">
        {count ? `Basket updated: ${summary}` : "Basket is empty"}
      </span>
    </section>
  );
}
