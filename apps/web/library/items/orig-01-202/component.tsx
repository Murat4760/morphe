"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import "./dish-memory-pairs.css";

export type MemoryDish = {
  id: string;
  name: string;
  src: string;
  alt: string;
};

type MemoryCard = {
  key: string;
  dish: MemoryDish;
  position: number;
};

type DishMemoryPairsProps = {
  dishes?: MemoryDish[];
  autoDemo?: boolean;
  className?: string;
};

const defaultDishes: MemoryDish[] = [
  { id: "fish", name: "Baked fish", src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato" },
  { id: "kebab", name: "Adana kebab", src: "/library/samples/03.webp", alt: "Adana kebab with rice" },
  { id: "baklava", name: "Baklava", src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava" },
  { id: "salad", name: "Salad bowl", src: "/library/samples/08.webp", alt: "Salad bowl with avocado and chickpeas" },
];

function makeDeck(dishes: MemoryDish[]): MemoryCard[] {
  const order = [0, 1, 2, 3, 0, 2, 1, 3];
  return order.map((dishIndex, position) => ({
    key: `${dishes[dishIndex].id}-${position}`,
    dish: dishes[dishIndex],
    position,
  }));
}

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function DishMemoryPairs({ dishes = defaultDishes, autoDemo = false, className = "" }: DishMemoryPairsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = usePreviewAwareMotion(rootRef);
  const cards = useRef<MemoryCard[]>(makeDeck(dishes)).current;
  const timersRef = useRef<number[]>([]);
  const interruptedRef = useRef(false);
  const [flippedKeys, setFlippedKeys] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [locked, setLocked] = useState(false);
  const [message, setMessage] = useState("All eight cards are face down.");
  const stateRef = useRef({ flippedKeys, locked, matchedIds });

  useEffect(() => {
    stateRef.current = { flippedKeys, locked, matchedIds };
  });

  const clearTimers = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    if (!autoDemo || motionAllowed === null) return undefined;
    if (!motionAllowed) {
      setMatchedIds(["fish"]);
      setTries(1);
      setMessage("Baked fish pair found. One try.");
      return undefined;
    }

    const choose = (key: string) => {
      if (!interruptedRef.current) chooseCard(key, true);
    };
    const timers = [
      window.setTimeout(() => choose("fish-0"), 260),
      window.setTimeout(() => choose("fish-4"), 590),
      window.setTimeout(() => choose("baklava-2"), 1080),
      window.setTimeout(() => choose("baklava-5"), 1370),
    ];
    timersRef.current.push(...timers);
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // The card chooser is stable for the fixed deck; adding it would restart the demo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoDemo, motionAllowed]);

  function chooseCard(key: string, automatic = false) {
    if (!automatic) interruptedRef.current = true;
    const current = stateRef.current;
    if (current.locked || current.flippedKeys.includes(key) || current.flippedKeys.length >= 2) return;
    const card = cards.find((entry) => entry.key === key);
    if (!card || current.matchedIds.includes(card.dish.id)) return;

    const next = [...current.flippedKeys, key];
    setFlippedKeys(next);
    if (next.length < 2) {
      setMessage(`Card ${card.position + 1} is face up. Choose one more.`);
      return;
    }

    setTries((count) => count + 1);
    const first = cards.find((entry) => entry.key === next[0]);
    const second = cards.find((entry) => entry.key === next[1]);
    if (!first || !second) return;
    setLocked(true);
    const matched = first.dish.id === second.dish.id;
    const delay = motionAllowed === false ? 120 : matched ? 360 : 850;
    const timer = window.setTimeout(() => {
      if (matched) {
        setMatchedIds((ids) => [...ids, first.dish.id]);
        setMessage(`${first.dish.name} pair found.`);
      } else {
        setMessage(`${first.dish.name} and ${second.dish.name} turn back over.`);
      }
      setFlippedKeys([]);
      setLocked(false);
    }, delay);
    timersRef.current.push(timer);
  }

  const pairsFound = matchedIds.length;

  return (
    <section
      ref={rootRef}
      className={`dmp ${className}`.trim()}
      aria-label="Dish memory pairs"
      data-motion={motionAllowed === false ? "reduced" : "on"}
      onPointerDown={() => { interruptedRef.current = true; }}
      onKeyDown={() => { interruptedRef.current = true; }}
    >
      <div className="dmp-card">
        <header className="dmp-head">
          <div>
            <h2>Dish memory</h2>
            <p>Turn two cards. Keep the pairs.</p>
          </div>
          <div className="dmp-score" aria-label={`${tries} tries, ${pairsFound} pairs found`}>
            <strong>{tries}</strong><span>tries</span>
          </div>
        </header>

        <ul className="dmp-grid" aria-label="Eight memory cards">
          {cards.map((card) => {
            const faceUp = flippedKeys.includes(card.key) || matchedIds.includes(card.dish.id);
            const matched = matchedIds.includes(card.dish.id);
            const state = matched ? `${card.dish.name}, matched` : faceUp ? `${card.dish.name}, face up` : "face down";
            return (
              <li key={card.key}>
                <button
                  type="button"
                  aria-label={`Card ${card.position + 1}, ${state}`}
                  aria-pressed={faceUp}
                  data-up={faceUp}
                  data-matched={matched}
                  onClick={() => chooseCard(card.key)}
                >
                  <span className="dmp-inner" aria-hidden="true">
                    <span className="dmp-face dmp-back"><span /></span>
                    <span className="dmp-face dmp-front">
                      <img src={card.dish.src} alt={card.dish.alt} width="1200" height="900" draggable="false" />
                      {matched && <span className="dmp-name">{card.dish.name}</span>}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="dmp-status" role="status" aria-live="polite">
          <span>{message}</span><strong>{pairsFound}/4 pairs</strong>
        </p>
      </div>
    </section>
  );
}
