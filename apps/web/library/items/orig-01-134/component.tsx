"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

import "./pairing-lines.css";

export type PairingItem = {
  id: string;
  name: string;
  detail: string;
};

export type PairingMatch = {
  dishId: string;
  drinkId: string;
  reason: string;
};

type PairingLinesProps = {
  dishes: PairingItem[];
  drinks: PairingItem[];
  pairings: PairingMatch[];
  autoDemo?: boolean;
  className?: string;
};

type GeometryLine = {
  id: string;
  path: string;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  reason: string;
};

type Geometry = {
  width: number;
  height: number;
  lines: GeometryLine[];
};

const emptyGeometry: Geometry = { width: 0, height: 0, lines: [] };

function usePreviewMotion(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setAllowed(!query.matches || inPreview);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function PairingLines({
  dishes,
  drinks,
  pairings,
  autoDemo = false,
  className = "",
}: PairingLinesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const interactedRef = useRef(false);
  const motionAllowed = usePreviewMotion(rootRef);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [geometry, setGeometry] = useState<Geometry>(emptyGeometry);

  const activeId = hoverId ?? pinnedId;
  const activeDish = dishes.find((item) => item.id === activeId) ?? null;
  const activeDrink = drinks.find((item) => item.id === activeId) ?? null;
  const activeSide = activeDish ? "dish" : activeDrink ? "drink" : null;

  const matches = useMemo(() => {
    if (!activeId || !activeSide) return [];
    return pairings
      .filter((pairing) => activeSide === "dish" ? pairing.dishId === activeId : pairing.drinkId === activeId)
      .map((pairing) => {
        const otherId = activeSide === "dish" ? pairing.drinkId : pairing.dishId;
        const other = (activeSide === "dish" ? drinks : dishes).find((item) => item.id === otherId);
        return other ? { ...pairing, other } : null;
      })
      .filter((match): match is PairingMatch & { other: PairingItem } => Boolean(match));
  }, [activeId, activeSide, dishes, drinks, pairings]);

  useEffect(() => {
    if (!autoDemo || motionAllowed !== true || !dishes.length) return undefined;
    const timer = window.setTimeout(() => {
      if (!interactedRef.current) setPinnedId(dishes[0].id);
    }, 560);
    return () => window.clearTimeout(timer);
  }, [autoDemo, dishes, motionAllowed]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const measure = () => {
      if (!activeId || !activeSide || !matches.length) {
        setGeometry(emptyGeometry);
        return;
      }
      const stageRect = stage.getBoundingClientRect();
      if (!stageRect.width || !stageRect.height) {
        setGeometry(emptyGeometry);
        return;
      }

      const lines = matches.flatMap((match) => {
        const dishElement = stage.querySelector<HTMLElement>(`[data-plt-dish="${match.dishId}"]`);
        const drinkElement = stage.querySelector<HTMLElement>(`[data-plt-drink="${match.drinkId}"]`);
        if (!dishElement || !drinkElement) return [];
        const dishRect = dishElement.getBoundingClientRect();
        const drinkRect = drinkElement.getBoundingClientRect();
        const x1 = dishRect.right - stageRect.left - 1;
        const y1 = dishRect.top + dishRect.height / 2 - stageRect.top;
        const x2 = drinkRect.left - stageRect.left + 1;
        const y2 = drinkRect.top + drinkRect.height / 2 - stageRect.top;
        const c1x = x1 + (x2 - x1) * 0.42;
        const c2x = x2 - (x2 - x1) * 0.42;
        const midX = (x1 + 3 * c1x + 3 * c2x + x2) / 8;
        const midY = (y1 + 3 * y1 + 3 * y2 + y2) / 8;
        return [{
          id: `${match.dishId}-${match.drinkId}`,
          path: `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`,
          x: x2,
          y: y2,
          labelX: midX,
          labelY: midY,
          reason: match.reason,
        }];
      });
      setGeometry({ width: stageRect.width, height: stageRect.height, lines });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [activeId, activeSide, matches]);

  const chooseItem = (id: string) => {
    interactedRef.current = true;
    setPinnedId(id);
  };

  const enterItem = (id: string) => {
    interactedRef.current = true;
    setHoverId(id);
  };

  const activeItem = activeDish ?? activeDrink;
  const announcement = activeItem && matches.length
    ? `${activeItem.name} pairs with ${matches.map((match) => `${match.other.name}, ${match.reason}`).join("; ")}.`
    : "Choose a dish or drink to see pairings.";

  const renderButton = (item: PairingItem, side: "dish" | "drink") => {
    const selected = activeId === item.id;
    return (
      <button
        key={item.id}
        type="button"
        className="plt-item"
        data-side={side}
        data-selected={selected}
        data-pinned={pinnedId === item.id}
        data-plt-dish={side === "dish" ? item.id : undefined}
        data-plt-drink={side === "drink" ? item.id : undefined}
        aria-pressed={pinnedId === item.id}
        onPointerEnter={() => enterItem(item.id)}
        onPointerLeave={() => setHoverId(null)}
        onFocus={() => enterItem(item.id)}
        onBlur={() => setHoverId(null)}
        onClick={() => chooseItem(item.id)}
      >
        <span className="plt-name">{item.name}</span>
        <span className="plt-detail-text">{item.detail}</span>
      </button>
    );
  };

  return (
    <section
      ref={rootRef}
      className={`plt ${className}`.trim()}
      data-motion={motionAllowed === true ? "true" : "false"}
      aria-label="Dish and drink pairings"
    >
      <div className="plt-card">
        <header className="plt-head">
          <h2 className="plt-title">Pairing lines</h2>
          <p>Choose either side.</p>
        </header>

        <div className="plt-stage-labels" aria-hidden="true">
          <span>Dishes</span>
          <span />
          <span>Drinks</span>
        </div>

        <div ref={stageRef} className="plt-stage">
          <div className="plt-column">{dishes.map((item) => renderButton(item, "dish"))}</div>
          <div className="plt-channel" aria-hidden="true" />
          <div className="plt-column">{drinks.map((item) => renderButton(item, "drink"))}</div>

          {geometry.width > 0 && geometry.lines.length > 0 && (
            <svg
              className="plt-lines"
              width={geometry.width}
              height={geometry.height}
              viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              aria-hidden="true"
              focusable="false"
            >
              {geometry.lines.map((line) => (
                <g key={`${activeId}-${line.id}`}>
                  <path className="plt-line-shadow" d={line.path} pathLength={1} />
                  <path className="plt-line" d={line.path} pathLength={1} />
                  <circle className="plt-endpoint" cx={line.x} cy={line.y} r={2.5} />
                </g>
              ))}
            </svg>
          )}

          {geometry.width > 0 && geometry.lines.length > 0 && (
            <div className="plt-reason-layer" aria-hidden="true">
              {geometry.lines.map((line) => (
                <span
                  key={`${activeId}-${line.id}-label`}
                  className="plt-reason"
                  style={{ left: line.labelX, top: line.labelY }}
                >
                  {line.reason}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="plt-narrow-detail">
          {activeItem ? (
            <>
              <p><strong>{activeItem.name}</strong> pairs with</p>
              {matches.length ? (
                <ul>
                  {matches.map((match) => (
                    <li key={`${match.dishId}-${match.drinkId}`}>
                      {match.other.name} <span>({match.reason})</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No pairing listed.</p>
              )}
            </>
          ) : (
            <p>Choose a dish or drink.</p>
          )}
        </div>
        <p className="plt-sr-only" role="status">{announcement}</p>
      </div>
    </section>
  );
}
