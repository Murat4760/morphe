"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import "./balanced-quote-mobile.css";

export type MobileQuote = {
  id: string;
  text: string;
  note: string;
};

type BalancedQuoteMobileProps = {
  quotes: MobileQuote[];
  autoDemo?: boolean;
  className?: string;
};

type Point = { x: number; y: number };
type MobilePositions = {
  pivot: Point;
  leftEnd: Point;
  rightEnd: Point;
  subPivot: Point;
  subLeft: Point;
  subRight: Point;
  cards: Point[];
};

const pivotX = 44;
const pivotY = 12;
const mainHalf = 28;
const subHalf = 10;
const mainDrop = 12;
const leadString = 20;
const subString = 22;

function positionsFor(mainAngle: number, subAngle: number): MobilePositions {
  const pivot = { x: pivotX, y: pivotY };
  const leftEnd = {
    x: pivot.x - mainHalf * Math.cos(mainAngle),
    y: pivot.y + mainHalf * Math.sin(mainAngle),
  };
  const rightEnd = {
    x: pivot.x + mainHalf * Math.cos(mainAngle),
    y: pivot.y - mainHalf * Math.sin(mainAngle),
  };
  const subPivot = { x: rightEnd.x, y: rightEnd.y + mainDrop };
  const subLeft = {
    x: subPivot.x - subHalf * Math.cos(subAngle),
    y: subPivot.y + subHalf * Math.sin(subAngle),
  };
  const subRight = {
    x: subPivot.x + subHalf * Math.cos(subAngle),
    y: subPivot.y - subHalf * Math.sin(subAngle),
  };
  return {
    pivot,
    leftEnd,
    rightEnd,
    subPivot,
    subLeft,
    subRight,
    cards: [
      { x: leftEnd.x, y: leftEnd.y + leadString },
      { x: subLeft.x, y: subLeft.y + subString },
      { x: subRight.x, y: subRight.y + subString },
    ],
  };
}

const restPositions = positionsFor(0, 0);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function setLine(line: SVGLineElement | null, from: Point, to: Point) {
  if (!line) return;
  line.setAttribute("x1", from.x.toFixed(2));
  line.setAttribute("y1", from.y.toFixed(2));
  line.setAttribute("x2", to.x.toFixed(2));
  line.setAttribute("y2", to.y.toFixed(2));
}

export default function BalancedQuoteMobile({ quotes, autoDemo = false, className = "" }: BalancedQuoteMobileProps) {
  const rootRef = useRef<HTMLElement>(null);
  const ceilingRef = useRef<SVGLineElement>(null);
  const mainArmRef = useRef<SVGLineElement>(null);
  const leadDropRef = useRef<SVGLineElement>(null);
  const rightDropRef = useRef<SVGLineElement>(null);
  const subArmRef = useRef<SVGLineElement>(null);
  const subLeftDropRef = useRef<SVGLineElement>(null);
  const subRightDropRef = useRef<SVGLineElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const interruptedRef = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const shownQuotes = quotes.slice(0, 3);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let width = Math.max(1, root.clientWidth);
    let height = Math.max(1, root.clientHeight);

    const apply = (mainAngle: number, subAngle: number) => {
      const points = positionsFor(mainAngle, subAngle);
      setLine(ceilingRef.current, { x: pivotX, y: 0 }, points.pivot);
      setLine(mainArmRef.current, points.leftEnd, points.rightEnd);
      setLine(leadDropRef.current, points.leftEnd, points.cards[0]);
      setLine(rightDropRef.current, points.rightEnd, points.subPivot);
      setLine(subArmRef.current, points.subLeft, points.subRight);
      setLine(subLeftDropRef.current, points.subLeft, points.cards[1]);
      setLine(subRightDropRef.current, points.subRight, points.cards[2]);
      points.cards.forEach((point, index) => {
        const card = cardRefs.current[index];
        if (!card) return;
        const rest = restPositions.cards[index];
        const dx = ((point.x - rest.x) / 100) * width;
        const dy = ((point.y - rest.y) / 100) * height;
        card.style.transform = `translate(-50%, 0) translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
    };

    if (reduced !== false) {
      apply(0, 0);
      return undefined;
    }

    const state = {
      time: 0,
      mainAngle: 0,
      mainVelocity: 0,
      subAngle: 0,
      subVelocity: 0,
    };
    let raf = 0;
    let last = 0;
    let visible = true;

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = last ? clamp((now - last) / 1000, 0.001, 0.04) : 1 / 60;
      last = now;
      state.time += dt;
      const mainTarget = Math.sin(state.time * 0.52) * 0.012;
      const subTarget = Math.sin(state.time * 0.43 + 1.4) * 0.018;
      state.mainVelocity += ((mainTarget - state.mainAngle) * 13 - state.mainVelocity * 3.7) * dt;
      state.subVelocity += ((subTarget - state.subAngle) * 15 - state.subVelocity * 3.9) * dt;
      state.mainAngle += state.mainVelocity * dt;
      state.subAngle += state.subVelocity * dt;
      apply(state.mainAngle, state.subAngle);
      raf = window.requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        last = 0;
        raf = window.requestAnimationFrame(frame);
      }
    };

    const push = (x: number, y: number, power: number) => {
      const mainReach = Math.max(0, 1 - Math.abs(y - 0.18) * 2.7);
      const sideReach = x > 0.45 ? 1 : 0.3;
      const subReach = Math.max(0, 1 - Math.abs(y - 0.35) * 2.2) * sideReach;
      state.mainVelocity += power * mainReach;
      state.subVelocity += power * subReach * 0.85;
    };

    let lastPointer: { x: number; time: number } | null = null;
    const onPointerMove = (event: PointerEvent) => {
      interruptedRef.current = true;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      const now = performance.now();
      if (lastPointer) {
        const elapsed = Math.max(0.016, (now - lastPointer.time) / 1000);
        const velocity = clamp((x - lastPointer.x) / elapsed, -4, 4);
        push(x, y, clamp(velocity * 0.22, -0.7, 0.7));
      }
      lastPointer = { x, time: now };
      wake();
    };
    const onPointerDown = (event: PointerEvent) => {
      interruptedRef.current = true;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      push(x, y, x < 0.5 ? -0.48 : 0.48);
      wake();
    };
    const onPointerLeave = () => {
      lastPointer = null;
    };
    const onVisibility = () => wake();

    const resizeObserver = new ResizeObserver(() => {
      width = Math.max(1, root.clientWidth);
      height = Math.max(1, root.clientHeight);
      apply(state.mainAngle, state.subAngle);
    });
    resizeObserver.observe(root);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
    });
    intersection.observe(root);
    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerdown", onPointerDown, { passive: true });
    root.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    const timers = autoDemo
      ? [window.setTimeout(() => {
          if (!interruptedRef.current) {
            state.mainVelocity += 0.46;
            state.subVelocity -= 0.52;
          }
        }, 360)]
      : [];

    apply(0, 0);
    wake();

    return () => {
      window.cancelAnimationFrame(raf);
      for (const timer of timers) window.clearTimeout(timer);
      resizeObserver.disconnect();
      intersection.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [autoDemo, reduced]);

  return (
    <section ref={rootRef} className={`bqm-root ${className}`} aria-label="Guest quotes on a balanced mobile">
      <h2 className="bqm-title">Guest notes</h2>
      <p className="bqm-hint">Move across the arms</p>
      <svg className="bqm-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <line ref={ceilingRef} className="bqm-string" x1={pivotX} y1="0" x2={pivotX} y2={pivotY} />
        <line ref={mainArmRef} className="bqm-arm" x1={restPositions.leftEnd.x} y1={restPositions.leftEnd.y} x2={restPositions.rightEnd.x} y2={restPositions.rightEnd.y} />
        <line ref={leadDropRef} className="bqm-string" x1={restPositions.leftEnd.x} y1={restPositions.leftEnd.y} x2={restPositions.cards[0].x} y2={restPositions.cards[0].y} />
        <line ref={rightDropRef} className="bqm-string" x1={restPositions.rightEnd.x} y1={restPositions.rightEnd.y} x2={restPositions.subPivot.x} y2={restPositions.subPivot.y} />
        <line ref={subArmRef} className="bqm-arm" x1={restPositions.subLeft.x} y1={restPositions.subLeft.y} x2={restPositions.subRight.x} y2={restPositions.subRight.y} />
        <line ref={subLeftDropRef} className="bqm-string" x1={restPositions.subLeft.x} y1={restPositions.subLeft.y} x2={restPositions.cards[1].x} y2={restPositions.cards[1].y} />
        <line ref={subRightDropRef} className="bqm-string" x1={restPositions.subRight.x} y1={restPositions.subRight.y} x2={restPositions.cards[2].x} y2={restPositions.cards[2].y} />
      </svg>
      {shownQuotes.map((quote, index) => (
        <figure
          key={quote.id}
          ref={(element) => {
            cardRefs.current[index] = element;
          }}
          className={index === 0 ? "bqm-quote bqm-quote-lead" : "bqm-quote"}
          style={{ left: `${restPositions.cards[index].x}%`, top: `${restPositions.cards[index].y}%` }}
        >
          <blockquote>“{quote.text}”</blockquote>
          <figcaption>{quote.note}</figcaption>
        </figure>
      ))}
    </section>
  );
}
