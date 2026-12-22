"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import "./ready-numbers-board.css";

export type ReadyNumbersBoardProps = {
  initialPreparing: string[];
  initialReady: string[];
  cycleMs?: number;
  playing?: boolean;
  title?: string;
};

type BoardState = {
  preparing: string[];
  ready: string[];
  lastReady: string | null;
  step: number;
};

const FLIP_MS = 520;
const FLIP_EASING = "cubic-bezier(0.23, 1, 0.32, 1)";

const uniqueOrders = (orders: string[]) => [...new Set(orders.map((order) => order.trim()).filter(Boolean))];

const nextOrderLabel = (orders: string[], fallback: string) => {
  const numeric = orders
    .map((order) => (/^\d+$/.test(order) ? { value: Number(order), length: order.length } : null))
    .filter((order): order is { value: number; length: number } => order !== null);
  if (!numeric.length) return fallback;
  const highest = numeric.reduce((best, order) => (order.value > best.value ? order : best), numeric[0]);
  return String(highest.value + 1).padStart(highest.length, "0");
};

export default function ReadyNumbersBoard({
  initialPreparing,
  initialReady,
  cycleMs = 2200,
  playing = true,
  title = "Order board",
}: ReadyNumbersBoardProps) {
  const rootRef = useRef<HTMLElement>(null);
  const orderRefs = useRef(new Map<string, HTMLLIElement>());
  const previousRects = useRef(new Map<string, DOMRect>());
  const [reducedStandalone, setReducedStandalone] = useState(false);
  const [board, setBoard] = useState<BoardState>(() => ({
    preparing: uniqueOrders(initialPreparing),
    ready: uniqueOrders(initialReady),
    lastReady: null,
    step: 0,
  }));

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedStandalone(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const measureOrders = useCallback(() => {
    const rects = new Map<string, DOMRect>();
    orderRefs.current.forEach((element, order) => {
      rects.set(order, element.getBoundingClientRect());
    });
    previousRects.current = rects;
  }, []);

  const advance = useCallback(() => {
    measureOrders();
    setBoard((current) => {
      const moving = current.preparing[0];
      const retiring = current.ready[current.ready.length - 1];
      if (!moving || !retiring) return current;
      const incoming = nextOrderLabel([...current.preparing, ...current.ready], retiring);
      return {
        preparing: [...current.preparing.slice(1), incoming],
        ready: [moving, ...current.ready.slice(0, -1)],
        lastReady: moving,
        step: current.step + 1,
      };
    });
  }, [measureOrders]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(advance, Math.max(700, cycleMs));
    return () => window.clearInterval(timer);
  }, [advance, cycleMs, playing]);

  useLayoutEffect(() => {
    if (board.step === 0) return undefined;
    const previous = previousRects.current;
    previousRects.current = new Map();
    if (reducedStandalone || !previous.size) return undefined;

    const animations: Animation[] = [];
    orderRefs.current.forEach((element, order) => {
      const before = previous.get(order);
      if (!before) return;
      const after = element.getBoundingClientRect();
      const dx = before.left - after.left;
      const dy = before.top - after.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      animations.push(
        element.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0px, 0px)" }],
          { duration: FLIP_MS, easing: FLIP_EASING },
        ),
      );
    });

    return () => animations.forEach((animation) => animation.cancel());
  }, [board.step, reducedStandalone]);

  const setOrderElement = (order: string) => (element: HTMLLIElement | null) => {
    if (element) orderRefs.current.set(order, element);
    else orderRefs.current.delete(order);
  };

  const renderColumn = (label: "Preparing" | "Ready", orders: string[]) => (
    <div className={`board-column board-${label.toLowerCase()}`}>
      <div className="board-column-head">
        <h3>{label}</h3>
        <span>{orders.length}</span>
      </div>
      <ul>
        {orders.map((order) => {
          const newest = label === "Ready" && order === board.lastReady;
          return (
            <li ref={setOrderElement(order)} data-newest={newest} key={order}>
              <span className="board-number" data-newest={newest} key={newest ? `${order}-${board.step}` : order}>
                {order}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <section className="board" aria-label={title} ref={rootRef}>
      <div className="board-card">
        <div className="board-head">
          <div>
            <p className="board-kicker">Counter pickup</p>
            <h2 className="board-title">{title}</h2>
          </div>
          <span className="board-live">Live</span>
        </div>
        <div className="board-columns">
          {renderColumn("Preparing", board.preparing)}
          {renderColumn("Ready", board.ready)}
        </div>
        <p className="board-sr-only" role="status">
          {board.lastReady ? `Order ${board.lastReady} is ready.` : ""}
        </p>
      </div>
    </section>
  );
}
