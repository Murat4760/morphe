"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import "./table-wishes-ranker.css";

export type TableWish = {
  id: string;
  label: string;
};

type Dragging = {
  id: string;
  pointerId: number;
  startY: number;
  offset: number;
  targetIndex: number;
};

type TableWishesRankerProps = {
  wishes?: TableWish[];
  initialOrder?: string[];
  autoDemo?: boolean;
  onOrderChange?: (order: string[]) => void;
  className?: string;
};

const defaultWishes: TableWish[] = [
  { id: "window", label: "Window" },
  { id: "terrace", label: "Terrace" },
  { id: "quiet", label: "Quiet corner" },
  { id: "kitchen", label: "Near the kitchen" },
];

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

function sameList(a: string[], b: string[]) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export default function TableWishesRanker({
  wishes = defaultWishes,
  initialOrder,
  autoDemo = false,
  onOrderChange,
  className = "",
}: TableWishesRankerProps) {
  const reactId = useId().replace(/:/g, "");
  const titleId = `${reactId}-title`;
  const rootRef = useRef<HTMLElement>(null);
  const rowRefs = useRef(new Map<string, HTMLLIElement>());
  const flipRects = useRef<Record<string, DOMRect>>({});
  const flipAnimations = useRef(new Map<string, Animation>());
  const reduced = useStandaloneReducedMotion(rootRef);
  const wishIds = useMemo(() => wishes.map((wish) => wish.id), [wishes]);
  const wishById = useMemo(() => new Map(wishes.map((wish) => [wish.id, wish])), [wishes]);
  const firstOrder = useMemo(() => {
    const requested = (initialOrder?.length ? initialOrder : wishIds).filter((id) => wishIds.includes(id));
    return [...requested, ...wishIds.filter((id) => !requested.includes(id))];
  }, [initialOrder, wishIds]);
  const [order, setOrder] = useState(firstOrder);
  const [dragging, setDragging] = useState<Dragging | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const orderRef = useRef(order);
  const draggingRef = useRef(dragging);
  const userInterrupted = useRef(false);
  orderRef.current = order;
  draggingRef.current = dragging;

  useEffect(() => {
    setOrder((current) => {
      const kept = current.filter((id) => wishIds.includes(id));
      const next = [...kept, ...wishIds.filter((id) => !kept.includes(id))];
      return sameList(current, next) ? current : next;
    });
  }, [wishIds]);

  useEffect(() => {
    onOrderChange?.(order);
  }, [onOrderChange, order]);

  useEffect(() => {
    const animations = flipAnimations.current;
    return () => {
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    };
  }, []);

  const captureRows = useCallback(() => {
    const rects: Record<string, DOMRect> = {};
    rowRefs.current.forEach((row, id) => {
      rects[id] = row.getBoundingClientRect();
    });
    flipAnimations.current.forEach((animation) => animation.cancel());
    flipAnimations.current.clear();
    return rects;
  }, []);

  const moveWishTo = useCallback(
    (id: string, targetIndex: number, source: "user" | "auto" = "user") => {
      if (source === "user") userInterrupted.current = true;
      const current = orderRef.current;
      const from = current.indexOf(id);
      if (from < 0) return;
      const bounded = Math.max(0, Math.min(current.length - 1, targetIndex));
      if (bounded === from) return;
      const next = current.filter((wishId) => wishId !== id);
      next.splice(bounded, 0, id);
      flipRects.current = captureRows();
      orderRef.current = next;
      setOrder(next);
      const label = wishById.get(id)?.label ?? id;
      setAnnouncement(`${label} moved to position ${bounded + 1} of ${next.length}`);
    },
    [captureRows, wishById],
  );

  const moveWishBy = useCallback(
    (id: string, delta: number, source: "user" | "auto" = "user") => {
      const index = orderRef.current.indexOf(id);
      if (index >= 0) moveWishTo(id, index + delta, source);
    },
    [moveWishTo],
  );

  useLayoutEffect(() => {
    const previous = flipRects.current;
    const ids = Object.keys(previous);
    if (!ids.length) return;
    flipRects.current = {};
    if (reduced !== false) return;
    ids.forEach((id) => {
      const row = rowRefs.current.get(id);
      const before = previous[id];
      if (!row || !before) return;
      const after = row.getBoundingClientRect();
      const x = before.left - after.left;
      const y = before.top - after.top;
      if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) return;
      const animation = row.animate(
        [
          { transform: `translate3d(${x}px, ${y}px, 0)` },
          { transform: "translate3d(0, 0, 0)" },
        ],
        { duration: 290, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
      animation.finished
        .catch(() => undefined)
        .finally(() => {
          if (flipAnimations.current.get(id) === animation) flipAnimations.current.delete(id);
        });
      flipAnimations.current.set(id, animation);
    });
  }, [order, reduced]);

  useEffect(() => {
    if (!autoDemo || reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!userInterrupted.current) moveWishBy("terrace", -1, "auto");
      }, 520),
      window.setTimeout(() => {
        if (!userInterrupted.current) moveWishBy("quiet", -1, "auto");
      }, 1900),
      window.setTimeout(() => {
        if (!userInterrupted.current) moveWishBy("window", 1, "auto");
      }, 3300),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, moveWishBy, reduced]);

  const targetForPointer = useCallback((id: string, clientY: number) => {
    const without = orderRef.current.filter((wishId) => wishId !== id);
    for (let index = 0; index < without.length; index += 1) {
      const row = rowRefs.current.get(without[index]);
      if (!row) continue;
      const rect = row.getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return index;
    }
    return without.length;
  }, []);

  const beginDrag = (event: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    userInterrupted.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const index = orderRef.current.indexOf(id);
    setDragging({ id, pointerId: event.pointerId, startY: event.clientY, offset: 0, targetIndex: index });
  };

  const updateDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = draggingRef.current;
    if (!current || event.pointerId !== current.pointerId) return;
    const targetIndex = targetForPointer(current.id, event.clientY);
    setDragging({ ...current, offset: event.clientY - current.startY, targetIndex });
  };

  const endDrag = (event: ReactPointerEvent<HTMLButtonElement>, cancelled = false) => {
    const current = draggingRef.current;
    if (!current || event.pointerId !== current.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(null);
    if (!cancelled) moveWishTo(current.id, current.targetIndex, "user");
  };

  const keyMove = (event: ReactKeyboardEvent<HTMLButtonElement>, id: string) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    moveWishBy(id, event.key === "ArrowUp" ? -1 : 1, "user");
  };

  const topWish = wishById.get(order[0]) ?? wishes[0];
  const withoutDragged = dragging ? order.filter((id) => id !== dragging.id) : [];
  const dropBefore = dragging && dragging.targetIndex < withoutDragged.length ? withoutDragged[dragging.targetIndex] : null;
  const dropAfter = dragging && dragging.targetIndex === withoutDragged.length ? withoutDragged[withoutDragged.length - 1] : null;

  return (
    <section ref={rootRef} className={`twish ${className}`.trim()} aria-labelledby={titleId}>
      <div className="twish-head">
        <h2 id={titleId}>Table wishes</h2>
        <p>
          Request: a <strong>{topWish?.label.toLowerCase()}</strong> table if one is free.
        </p>
      </div>
      <ol className="twish-list" aria-label="Table wishes in priority order">
        {order.map((id, index) => {
          const wish = wishById.get(id);
          if (!wish) return null;
          const isDragging = dragging?.id === id;
          return (
            <li
              key={id}
              ref={(node) => {
                if (node) rowRefs.current.set(id, node);
                else rowRefs.current.delete(id);
              }}
              className="twish-row"
              data-dragging={isDragging || undefined}
              data-drop-before={dropBefore === id || undefined}
              data-drop-after={dropAfter === id || undefined}
              style={isDragging ? { transform: `translate3d(0, ${dragging.offset}px, 0)` } : undefined}
            >
              <button
                type="button"
                className="twish-grip"
                aria-label={`Drag ${wish.label}`}
                onPointerDown={(event) => beginDrag(event, id)}
                onPointerMove={updateDrag}
                onPointerUp={(event) => endDrag(event)}
                onPointerCancel={(event) => endDrag(event, true)}
                onKeyDown={(event) => keyMove(event, id)}
              >
                <span aria-hidden="true" />
              </button>
              <span className="twish-label">
                <span className="twish-rank">{index + 1}</span>
                <span className="twish-name">{wish.label}</span>
              </span>
              <span className="twish-actions">
                <button
                  type="button"
                  className="twish-move"
                  aria-label={`Move ${wish.label} up`}
                  disabled={index === 0}
                  onClick={() => moveWishBy(id, -1, "user")}
                >
                  Up
                </button>
                <button
                  type="button"
                  className="twish-move"
                  aria-label={`Move ${wish.label} down`}
                  disabled={index === order.length - 1}
                  onClick={() => moveWishBy(id, 1, "user")}
                >
                  Down
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="twish-sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
