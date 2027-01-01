"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import "./order-again-card.css";

export type OrderAgainLine = {
  id: string;
  name: string;
  note?: string;
  price: number;
  quantity: number;
};

export type OrderAgainCardProps = {
  initialItems?: OrderAgainLine[];
  storageKey?: string;
  currency?: string;
  locale?: string;
  autoDemo?: boolean;
  className?: string;
  onBasketChange?: (count: number) => void;
};

type DroppedLine = {
  line: OrderAgainLine;
  index: number;
};

type Flight = {
  id: number;
  count: number;
  x: number;
  y: number;
  midX: number;
  midY: number;
  endX: number;
  endY: number;
};

const fallbackItems: OrderAgainLine[] = [];

function clampQuantity(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(9, Math.max(1, Math.round(number)));
}

function cleanLines(items: unknown): OrderAgainLine[] {
  if (!Array.isArray(items)) return [];
  return items.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const entry = item as Partial<OrderAgainLine>;
    const name = typeof entry.name === "string" ? entry.name.trim() : "";
    const price = typeof entry.price === "number" ? entry.price : Number(entry.price);
    if (!name || !Number.isFinite(price) || price < 0) return [];
    return [{
      id: typeof entry.id === "string" && entry.id.trim() ? entry.id : `line-${index}`,
      name,
      note: typeof entry.note === "string" ? entry.note : undefined,
      price,
      quantity: clampQuantity(entry.quantity),
    }];
  });
}

function usePreviewMotion(rootRef: RefObject<HTMLElement | null>) {
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return still;
}

function readStoredLines(key: string) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? cleanLines(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export default function OrderAgainCard({
  initialItems = fallbackItems,
  storageKey = "morphe-order-again",
  currency = "USD",
  locale = "en-US",
  autoDemo = false,
  className = "",
  onBasketChange,
}: OrderAgainCardProps) {
  const rootRef = useRef<HTMLElement>(null);
  const basketRef = useRef<HTMLDivElement>(null);
  const putRef = useRef<HTMLButtonElement>(null);
  const touchedRef = useRef(false);
  const still = usePreviewMotion(rootRef);
  const [lines, setLines] = useState<OrderAgainLine[]>(() => cleanLines(initialItems));
  const [ready, setReady] = useState(false);
  const [basketCount, setBasketCount] = useState(0);
  const [bumpKey, setBumpKey] = useState(0);
  const [dropped, setDropped] = useState<DroppedLine | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [message, setMessage] = useState("Order ready to review.");
  const linesRef = useRef(lines);
  const flightTimerRef = useRef(0);

  const money = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [currency, locale]);
  const totalCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const totalPrice = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);

  useEffect(() => {
    return () => window.clearTimeout(flightTimerRef.current);
  }, []);

  useEffect(() => {
    const stored = readStoredLines(storageKey);
    if (stored.length) setLines(stored);
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(lines));
    } catch {
    }
  }, [lines, ready, storageKey]);

  useEffect(() => {
    if (!dropped) return undefined;
    const timer = window.setTimeout(() => setDropped(null), 5200);
    return () => window.clearTimeout(timer);
  }, [dropped]);

  useEffect(() => {
    if (!autoDemo || still !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        const first = linesRef.current[0];
        if (!touchedRef.current && first) {
          setLines((current) => current.map((line) => line.id === first.id ? { ...line, quantity: clampQuantity(line.quantity + 1) } : line));
          setMessage(`${first.name} increased by one.`);
        }
      }, 560),
      window.setTimeout(() => {
        if (!touchedRef.current) putRef.current?.click();
      }, 1320),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, still]);

  const changeQuantity = (id: string, delta: number, manual = true) => {
    if (manual) touchedRef.current = true;
    setLines((current) => current.map((line) => line.id === id ? { ...line, quantity: clampQuantity(line.quantity + delta) } : line));
    const line = lines.find((entry) => entry.id === id);
    if (line) setMessage(`${line.name} quantity updated.`);
  };

  const dropLine = (id: string) => {
    touchedRef.current = true;
    setLines((current) => {
      const index = current.findIndex((line) => line.id === id);
      if (index === -1) return current;
      const line = current[index];
      setDropped({ line, index });
      setMessage(`${line.name} dropped. Undo is available for a few seconds.`);
      return current.filter((entry) => entry.id !== id);
    });
  };

  const undoDrop = () => {
    touchedRef.current = true;
    if (!dropped) return;
    setLines((current) => {
      const next = [...current];
      next.splice(Math.min(dropped.index, next.length), 0, dropped.line);
      return next;
    });
    setMessage(`${dropped.line.name} is back in the order.`);
    setDropped(null);
  };

  function putInBasket(manual = true) {
    if (manual) touchedRef.current = true;
    if (!lines.length || !totalCount) return;
    const count = totalCount;
    setBasketCount((current) => {
      const next = current + count;
      onBasketChange?.(next);
      return next;
    });
    setBumpKey((key) => key + 1);
    setMessage(count === 1 ? "1 dish put in the basket." : `${count} dishes put in the basket.`);

    if (still === true) return;
    const root = rootRef.current;
    const basket = basketRef.current;
    const button = putRef.current;
    if (!root || !basket || !button) return;
    const rootBox = root.getBoundingClientRect();
    const basketBox = basket.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    const x = buttonBox.left + buttonBox.width / 2 - rootBox.left;
    const y = buttonBox.top + buttonBox.height / 2 - rootBox.top;
    const endX = basketBox.left + basketBox.width / 2 - rootBox.left - x;
    const endY = basketBox.top + basketBox.height / 2 - rootBox.top - y;
    const id = Date.now();
    setFlight({
      id,
      count,
      x,
      y,
      midX: endX * 0.54,
      midY: endY * 0.54 - 18,
      endX,
      endY,
    });
    window.clearTimeout(flightTimerRef.current);
    flightTimerRef.current = window.setTimeout(() => {
      setFlight((current) => current?.id === id ? null : current);
    }, 760);
  }

  const flightStyle = flight ? {
    left: flight.x,
    top: flight.y,
    "--oac-mid-x": `${flight.midX}px`,
    "--oac-mid-y": `${flight.midY}px`,
    "--oac-end-x": `${flight.endX}px`,
    "--oac-end-y": `${flight.endY}px`,
  } as CSSProperties : undefined;

  return (
    <section ref={rootRef} className={`oac ${className}`.trim()} data-motion={still === true ? "still" : "full"} aria-label="Order again">
      <div className="oac-head">
        <div className="oac-titlewrap">
          <h2 className="oac-title">Order again</h2>
          {dropped ? (
            <p className="oac-note">
              {dropped.line.name} dropped. <button type="button" className="oac-undo" onClick={undoDrop}>Undo</button>
            </p>
          ) : (
            <p className="oac-note">Kept only on this device</p>
          )}
        </div>
        <div ref={basketRef} className="oac-basket" aria-live="polite" aria-label={`${basketCount} dishes in basket`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
            <path d="M5 8h14l-1.4 11a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5 8Z" />
            <path d="M8.5 8a3.5 3.5 0 0 1 7 0" />
          </svg>
          <span key={bumpKey} className="oac-basket-count">{basketCount}</span>
        </div>
      </div>

      {lines.length === 0 ? (
        <div className="oac-empty">
          <p className="oac-empty-title">No earlier order is kept here yet.</p>
          <p className="oac-empty-copy">After your first visit, this card can bring the dishes back for a quick check.</p>
        </div>
      ) : (
        <>
          <ul className="oac-lines" aria-label="Last order">
            {lines.map((line) => (
              <li className="oac-line" key={line.id}>
                <div className="oac-dish">
                  <strong>{line.name}</strong>
                  <span>{money.format(line.price)} each{line.note ? ` · ${line.note}` : ""}</span>
                </div>
                <div className="oac-controls">
                  <button type="button" aria-label={`One less ${line.name}`} onClick={() => changeQuantity(line.id, -1)}>−</button>
                  <output aria-label={`${line.quantity} of ${line.name}`}>{line.quantity}</output>
                  <button type="button" aria-label={`One more ${line.name}`} onClick={() => changeQuantity(line.id, 1)}>+</button>
                  <button type="button" className="oac-drop" aria-label={`Drop ${line.name}`} onClick={() => dropLine(line.id)}>×</button>
                </div>
              </li>
            ))}
          </ul>

          <div className="oac-foot">
            <div className="oac-total">
              <span>{totalCount} {totalCount === 1 ? "dish" : "dishes"}</span>
              <strong>{money.format(totalPrice)}</strong>
            </div>
            <button ref={putRef} type="button" className="oac-put" onClick={() => putInBasket()} disabled={!totalCount}>
              Put in basket
            </button>
          </div>
        </>
      )}

      <p className="oac-reader" aria-live="polite">{message}</p>
      {flight && (
        <span className="oac-flight" style={flightStyle} aria-hidden="true">{flight.count}</span>
      )}
    </section>
  );
}
