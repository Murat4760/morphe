"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";

import "./half-and-half-pizza.css";

export type PizzaHalfChoice = {
  id: string;
  label: string;
  price: number;
};

type HalfAndHalfPizzaProps = {
  choices?: PizzaHalfChoice[];
  initialLeft?: string;
  initialRight?: string;
  autoDemo?: boolean;
  onSelectionChange?: (left: string, right: string) => void;
  className?: string;
};

type ToppingPiece = {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  kind: number;
};

const defaultChoices: PizzaHalfChoice[] = [
  { id: "margherita", label: "Margherita", price: 11.5 },
  { id: "mushroom", label: "Mushroom and thyme", price: 12 },
  { id: "pepperoni", label: "Pepperoni", price: 13 },
  { id: "garden", label: "Garden vegetables", price: 12.5 },
];

const priceFormat = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function hashText(text: string) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededPieces(side: "left" | "right", flavour: string, count = 11): ToppingPiece[] {
  let state = hashText(`${side}:${flavour}`) || 1;
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
  const centre = side === "left" ? Math.PI : 0;
  return Array.from({ length: count }, (_, index) => {
    const angle = centre + (next() - 0.5) * Math.PI * 0.82;
    const radius = 11 + next() * 31;
    return {
      x: 60 + Math.cos(angle) * radius,
      y: 60 + Math.sin(angle) * radius,
      rotate: Math.round((next() - 0.5) * 150),
      scale: 0.72 + next() * 0.44,
      kind: index + Math.floor(next() * 3),
    };
  });
}

function ToppingShape({ flavour, kind }: { flavour: string; kind: number }) {
  if (flavour === "pepperoni") {
    return (
      <g>
        <circle r="4.7" fill="#b7372d" stroke="#7f241f" strokeWidth="0.8" />
        <circle cx="-1.3" cy="-1" r="0.75" fill="#d96555" />
        <circle cx="1.5" cy="1.3" r="0.62" fill="#d96555" />
      </g>
    );
  }
  if (flavour === "mushroom") {
    return kind % 3 === 0 ? (
      <g>
        <ellipse rx="4.1" ry="2.7" fill="#188a45" stroke="#0e5d31" strokeWidth="0.65" />
        <path d="M -2.8 0.6 C -1 2.1 1 2.1 2.8 0.6" fill="none" stroke="#d9ead8" strokeWidth="0.55" />
      </g>
    ) : (
      <g>
        <path d="M -4 -0.2 C -3.8 -3.5 3.8 -3.5 4 -0.2 L 2.4 0.8 L -2.4 0.8 Z" fill="#d8c4a2" stroke="#8a7054" strokeWidth="0.65" />
        <rect x="-1.3" y="0.4" width="2.6" height="3.4" rx="1" fill="#eee2cc" stroke="#8a7054" strokeWidth="0.55" />
      </g>
    );
  }
  if (flavour === "garden") {
    return kind % 3 === 0 ? (
      <g>
        <circle r="3.2" fill="none" stroke="#3e6130" strokeWidth="1.6" />
        <circle r="0.9" fill="#253f1f" />
      </g>
    ) : kind % 3 === 1 ? (
      <rect x="-4.2" y="-1.8" width="8.4" height="3.6" rx="1.8" fill="#f1c84e" stroke="#a76f1f" strokeWidth="0.6" />
    ) : (
      <rect x="-3.7" y="-2.1" width="7.4" height="4.2" rx="1.7" fill="#3f9d4f" stroke="#20642f" strokeWidth="0.6" />
    );
  }
  return kind % 2 === 0 ? (
    <g>
      <ellipse rx="4.1" ry="2.6" fill="#218a46" stroke="#105e2e" strokeWidth="0.65" />
      <path d="M -2.7 0.5 C -0.8 1.8 0.9 1.8 2.7 0.5" fill="none" stroke="#d9ead8" strokeWidth="0.5" />
    </g>
  ) : (
    <g>
      <circle r="3.6" fill="#fff0c7" stroke="#d2b77d" strokeWidth="0.6" />
      <circle cx="-0.8" cy="-0.7" r="0.55" fill="#f8dc93" />
    </g>
  );
}

function Toppings({ side, choice, clipSuffix }: { side: "left" | "right"; choice: PizzaHalfChoice; clipSuffix: string }) {
  const pieces = seededPieces(side, choice.id);
  return (
    <g clipPath={`url(#hhp-${side}-clip-${clipSuffix})`}>
      {pieces.map((piece, index) => (
        <g key={`${piece.x.toFixed(2)}-${index}`} transform={`translate(${piece.x.toFixed(2)} ${piece.y.toFixed(2)}) rotate(${piece.rotate}) scale(${piece.scale.toFixed(2)})`}>
          <g className="hhp-piece" style={{ animationDelay: `${index * 26}ms` }}>
            <ToppingShape flavour={choice.id} kind={piece.kind} />
          </g>
        </g>
      ))}
    </g>
  );
}

export default function HalfAndHalfPizza({
  choices = defaultChoices,
  initialLeft,
  initialRight,
  autoDemo = false,
  onSelectionChange,
  className = "",
}: HalfAndHalfPizzaProps) {
  const reactId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const userInterrupted = useRef(false);
  const firstChoice = choices[0] ?? defaultChoices[0];
  const secondChoice = choices[1] ?? choices[0] ?? defaultChoices[1];
  const [leftId, setLeftId] = useState(initialLeft && choices.some((choice) => choice.id === initialLeft) ? initialLeft : firstChoice.id);
  const [rightId, setRightId] = useState(initialRight && choices.some((choice) => choice.id === initialRight) ? initialRight : secondChoice.id);
  const choiceById = useMemo(() => new Map(choices.map((choice) => [choice.id, choice])), [choices]);
  const left = choiceById.get(leftId) ?? firstChoice;
  const right = choiceById.get(rightId) ?? secondChoice;
  const dearer = left.price >= right.price ? left : right;
  const selectId = `${reactId}-half`;

  useEffect(() => {
    onSelectionChange?.(left.id, right.id);
  }, [left.id, onSelectionChange, right.id]);

  useEffect(() => {
    if (!autoDemo || reduced !== false) return undefined;
    const pepperoni = choices.some((choice) => choice.id === "pepperoni") ? "pepperoni" : null;
    const garden = choices.some((choice) => choice.id === "garden") ? "garden" : null;
    const timers = [
      window.setTimeout(() => {
        if (!userInterrupted.current && pepperoni) setRightId(pepperoni);
      }, 620),
      window.setTimeout(() => {
        if (!userInterrupted.current && garden) setLeftId(garden);
      }, 2450),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, choices, reduced]);

  const selectHalf = (side: "left" | "right", value: string) => {
    userInterrupted.current = true;
    if (side === "left") setLeftId(value);
    else setRightId(value);
  };

  return (
    <section ref={rootRef} className={`hhp ${className}`.trim()} data-motion={reduced === false ? "full" : "reduced"} aria-label="Half-and-half pizza builder">
      <div className="hhp-controls">
        <div className="hhp-field">
          <label htmlFor={`${selectId}-left`}>Left half</label>
          <select id={`${selectId}-left`} name="left-half" autoComplete="off" value={left.id} onChange={(event) => selectHalf("left", event.target.value)}>
            {choices.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {choice.label}
              </option>
            ))}
          </select>
        </div>
        <div className="hhp-field">
          <label htmlFor={`${selectId}-right`}>Right half</label>
          <select id={`${selectId}-right`} name="right-half" autoComplete="off" value={right.id} onChange={(event) => selectHalf("right", event.target.value)}>
            {choices.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {choice.label}
              </option>
            ))}
          </select>
        </div>
        <div className="hhp-price" role="status" aria-live="polite">
          <strong>{priceFormat.format(dearer.price)}</strong>
          <span>Charged at the dearer half.</span>
        </div>
      </div>
      <div className="hhp-visual">
        <svg className="hhp-svg" viewBox="0 0 120 120" role="img" aria-labelledby={`${reactId}-pizza-title`}>
          <title id={`${reactId}-pizza-title`}>{`${left.label} on the left half and ${right.label} on the right half`}</title>
          <defs>
            <clipPath id={`hhp-left-clip-${reactId}`}>
              <rect x="4" y="4" width="56" height="112" />
            </clipPath>
            <clipPath id={`hhp-right-clip-${reactId}`}>
              <rect x="60" y="4" width="56" height="112" />
            </clipPath>
          </defs>
          <circle cx="60" cy="60" r="55" fill="#c98045" />
          <circle cx="60" cy="60" r="50" fill="#e2aa62" />
          <g clipPath={`url(#hhp-left-clip-${reactId})`}>
            <circle cx="60" cy="60" r="45" fill="#b94b34" />
            <circle cx="60" cy="60" r="42" fill="#f3cf78" />
          </g>
          <g clipPath={`url(#hhp-right-clip-${reactId})`}>
            <circle cx="60" cy="60" r="45" fill="#b94b34" />
            <circle cx="60" cy="60" r="42" fill="#f6d784" />
          </g>
          <g key={`left-${left.id}`}>
            <Toppings side="left" choice={left} clipSuffix={reactId} />
          </g>
          <g key={`right-${right.id}`}>
            <Toppings side="right" choice={right} clipSuffix={reactId} />
          </g>
          <path d="M60 7 L60 113" stroke="#b97942" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="60" cy="60" r="54" fill="none" stroke="#9f5f32" strokeWidth="2.2" />
          <circle cx="35" cy="23" r="2.1" fill="#a96638" opacity="0.38" />
          <circle cx="86" cy="29" r="1.7" fill="#a96638" opacity="0.32" />
          <circle cx="72" cy="96" r="2" fill="#a96638" opacity="0.28" />
        </svg>
      </div>
    </section>
  );
}
