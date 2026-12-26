"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from "react";

import "./what-a-price-covers.css";

export type PriceShare = {
  id: string;
  label: string;
  amountCents: number;
  detail: string;
};

type WhatAPriceCoversProps = {
  dishName: string;
  shares: PriceShare[];
  currency?: string;
  locale?: string;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelect?: (id: string) => void;
  className?: string;
};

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

function wrapIndex(index: number, count: number) {
  if (!count) return 0;
  return ((index % count) + count) % count;
}

export default function WhatAPriceCovers({
  dishName,
  shares,
  currency = "GBP",
  locale = "en-GB",
  selectedId,
  defaultSelectedId,
  onSelect,
  className = "",
}: WhatAPriceCoversProps) {
  const rootRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = usePreviewReducedMotion(rootRef);
  const [drawn, setDrawn] = useState(false);
  const totalCents = shares.reduce((sum, share) => sum + Math.max(0, share.amountCents), 0);
  const firstId = shares[0]?.id ?? "";
  const [internalId, setInternalId] = useState(defaultSelectedId ?? firstId);
  const activeId = selectedId ?? internalId;
  const activeIndex = Math.max(0, shares.findIndex((share) => share.id === activeId));
  const activeShare = shares[activeIndex] ?? shares[0];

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

  useEffect(() => {
    if (reduced === null) return undefined;
    if (reduced) {
      setDrawn(true);
      return undefined;
    }
    setDrawn(false);
    const timer = window.setTimeout(() => setDrawn(true), 60);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  if (!shares.length || !activeShare) {
    return (
      <section ref={rootRef} className={`wapc ${className}`.trim()}>
        <p className="wapc-empty">No price split is available.</p>
      </section>
    );
  }

  const choose = (id: string) => {
    if (selectedId === undefined) setInternalId(id);
    onSelect?.(id);
  };

  const moveByKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = activeIndex + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = activeIndex - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = shares.length - 1;
    if (next === null) return;
    event.preventDefault();
    const wrapped = wrapIndex(next, shares.length);
    choose(shares[wrapped].id);
    buttonRefs.current[wrapped]?.focus();
  };

  return (
    <section
      ref={rootRef}
      className={`wapc ${className}`.trim()}
      data-drawn={drawn ? "true" : "false"}
      data-reduced={reduced ? "true" : "false"}
      aria-label={`What the price of ${dishName} covers`}
    >
      <div className="wapc-card">
        <header className="wapc-header">
          <div className="wapc-heading">
            <p className="wapc-kicker">Sample price split</p>
            <h2>{dishName}</h2>
          </div>
          <strong className="wapc-price">{money.format(totalCents / 100)}</strong>
        </header>

        <div
          className="wapc-bar"
          role="radiogroup"
          aria-label={`Parts of the ${money.format(totalCents / 100)} price`}
          onKeyDown={moveByKey}
        >
          {shares.map((share, index) => {
            const width = totalCents ? (share.amountCents / totalCents) * 100 : 0;
            const selected = share.id === activeShare.id;
            const style = {
              "--wapc-width": `${width}%`,
              "--wapc-delay": `${100 + index * 95}ms`,
            } as CSSProperties;
            return (
              <button
                key={share.id}
                ref={(element) => {
                  buttonRefs.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${share.label}, ${money.format(share.amountCents / 100)}`}
                tabIndex={selected ? 0 : -1}
                className="wapc-part"
                data-tone={index % 5}
                data-selected={selected ? "true" : "false"}
                style={style}
                onClick={() => choose(share.id)}
              >
                <span className="wapc-part-label">{share.label}</span>
              </button>
            );
          })}
        </div>

        <ul className="wapc-legend" aria-hidden="true">
          {shares.map((share, index) => (
            <li key={share.id} data-tone={index % 5} data-selected={share.id === activeShare.id ? "true" : "false"}>
              <span className="wapc-key" />
              <span>{share.label}</span>
            </li>
          ))}
        </ul>

        <div className="wapc-detail" aria-live="polite" key={activeShare.id}>
          <div className="wapc-detail-head">
            <strong>{activeShare.label}</strong>
            <span>{money.format(activeShare.amountCents / 100)}</span>
          </div>
          <p>{activeShare.detail}</p>
          <span className="wapc-share">
            {new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(totalCents ? (activeShare.amountCents / totalCents) * 100 : 0)}% of the price
          </span>
        </div>

        <p className="wapc-note">Shares are a sample and add up to the dish price.</p>
      </div>
    </section>
  );
}
