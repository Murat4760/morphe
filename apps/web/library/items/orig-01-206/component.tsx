"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import "./recently-viewed-dishes.css";

export type RecentDish = {
  id: string;
  name: string;
  price?: string;
  image?: string;
  alt?: string;
};

export type RecentlyViewedDishesProps = {
  dishes: RecentDish[];
  ids: string[];
  onOpen: (id: string) => void;
  onClear: () => void;
  title?: string;
  className?: string;
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function readStoredIds(storageKey: string, maxItems: number) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string").slice(0, maxItems);
  } catch {
    return [];
  }
}

export function useRecentlyViewedDishes(storageKey = "morphe-recently-viewed-dishes", maxItems = 5) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIds(readStoredIds(storageKey, maxItems));
    setReady(true);
  }, [maxItems, storageKey]);

  useEffect(() => {
    if (!ready) return;
    try {
      if (ids.length) window.localStorage.setItem(storageKey, JSON.stringify(ids));
      else window.localStorage.removeItem(storageKey);
    } catch {
      // A blocked store simply makes the strip session-only.
    }
  }, [ids, ready, storageKey]);

  const record = useCallback(
    (id: string) => {
      setIds((current) => [id, ...current.filter((entry) => entry !== id)].slice(0, maxItems));
    },
    [maxItems],
  );

  const clear = useCallback(() => setIds([]), []);

  return { ids, record, clear, ready };
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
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

export default function RecentlyViewedDishes({
  dishes,
  ids,
  onOpen,
  onClear,
  title = "Recently viewed",
  className = "",
}: RecentlyViewedDishesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const positionsRef = useRef(new Map<string, number>());
  const reduced = useStandaloneReducedMotion(rootRef);
  const visible = ids
    .map((id) => dishes.find((dish) => dish.id === id))
    .filter((dish): dish is RecentDish => Boolean(dish))
    .slice(0, 5);
  const orderKey = visible.map((dish) => dish.id).join("|");

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const nextPositions = new Map<string, number>();
    const tiles = Array.from(list.querySelectorAll<HTMLElement>("[data-recent-dish]"));
    for (const tile of tiles) {
      nextPositions.set(tile.dataset.recentDish ?? "", tile.getBoundingClientRect().left);
    }

    if (reduced !== false) {
      positionsRef.current = nextPositions;
      return undefined;
    }

    const animations: Animation[] = [];
    for (const tile of tiles) {
      const id = tile.dataset.recentDish ?? "";
      const current = nextPositions.get(id) ?? 0;
      const previous = positionsRef.current.get(id);
      if (previous !== undefined) {
        const shift = previous - current;
        if (Math.abs(shift) > 1) {
          animations.push(
            tile.animate(
              [{ transform: `translateX(${shift}px)` }, { transform: "translateX(0)" }],
              { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            ),
          );
        }
      } else {
        animations.push(
          tile.animate(
            [
              { opacity: 0, transform: "translateX(-0.65em)" },
              { opacity: 1, transform: "translateX(0)" },
            ],
            { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          ),
        );
      }
    }
    positionsRef.current = nextPositions;
    return () => {
      for (const animation of animations) animation.cancel();
    };
  }, [orderKey, reduced]);

  if (!visible.length) return null;

  return (
    <section ref={rootRef} className={`rvd ${className}`.trim()} aria-label={title}>
      <div className="rvd-head">
        <h2 className="rvd-title">{title}</h2>
        <button className="rvd-clear" type="button" onClick={onClear}>
          Clear
        </button>
      </div>
      <div className="rvd-list" ref={listRef}>
        {visible.map((dish) => (
          <button
            className="rvd-tile"
            data-recent-dish={dish.id}
            key={dish.id}
            type="button"
            onClick={() => onOpen(dish.id)}
          >
            {dish.image ? (
              <img className="rvd-image" src={dish.image} width="96" height="96" alt="" />
            ) : (
              <span className="rvd-image rvd-image-blank" aria-hidden="true" />
            )}
            <span className="rvd-name">{dish.name}</span>
            {dish.price ? <span className="rvd-price">{dish.price}</span> : null}
          </button>
        ))}
      </div>
    </section>
  );
}
