"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

import "./step-free-route-line.css";

export type AccessRouteStop = {
  id: string;
  label: string;
  detail: string;
};

export type AccessRoute = {
  id: string;
  label: string;
  summary: string;
  stops: AccessRouteStop[];
};

type StepFreeRouteLineProps = {
  frontRoute: AccessRoute;
  stepFreeRoute: AccessRoute;
  stepFree?: boolean;
  defaultStepFree?: boolean;
  onStepFreeChange?: (stepFree: boolean) => void;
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

export default function StepFreeRouteLine({
  frontRoute,
  stepFreeRoute,
  stepFree,
  defaultStepFree = false,
  onStepFreeChange,
  className = "",
}: StepFreeRouteLineProps) {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const controlled = typeof stepFree === "boolean";
  const [innerStepFree, setInnerStepFree] = useState(defaultStepFree);
  const activeStepFree = controlled ? stepFree : innerStepFree;
  const route = activeStepFree ? stepFreeRoute : frontRoute;
  const [travelRun, setTravelRun] = useState(0);
  const [travelDistance, setTravelDistance] = useState(0);
  const lastRoute = useRef(route.id);

  useEffect(() => {
    const changed = lastRoute.current !== route.id;
    lastRoute.current = route.id;
    if (!changed) return;
    if (reduced === false) setTravelRun((run) => run + 1);
    else setTravelRun(0);
  }, [route.id, reduced]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const measure = () => setTravelDistance(Math.max(0, list.clientHeight - 12));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  const choose = (next: boolean) => {
    if (!controlled) setInnerStepFree(next);
    onStepFreeChange?.(next);
  };

  const travelling = reduced === false && travelRun > 0;

  return (
    <section ref={rootRef} className={`sfr ${className}`.trim()} aria-label="Step-free access route">
      <div className="sfr__card">
        <header className="sfr__head">
          <div className="sfr__heading">
            <h2>Way into the dining room</h2>
            <p aria-live="polite">{route.summary}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={activeStepFree}
            className="sfr__switch"
            onClick={() => choose(!activeStepFree)}
          >
            <span className="sfr__switchlabel">Step-free</span>
            <span className="sfr__track" aria-hidden="true">
              <span className="sfr__thumb" />
            </span>
          </button>
        </header>

        <div className="sfr__map">
          <ol
            ref={listRef}
            className={travelling ? "sfr__stops sfr__stops--travel" : "sfr__stops"}
            aria-label={`${route.label} stops`}
          >
            {route.stops.map((stop, index) => (
              <li className="sfr__stop" key={`${route.id}-${travelRun}-${stop.id}`} style={{ "--sfr-stop-delay": `${index * 95}ms` } as CSSProperties}>
                <span className="sfr__dot" aria-hidden="true" />
                <span className="sfr__stoptext">
                  <strong>{stop.label}</strong>
                  <span>{stop.detail}</span>
                </span>
              </li>
            ))}
          </ol>
          {travelling && (
            <span
              className="sfr__traveller"
              key={travelRun}
              style={{ "--sfr-travel-distance": `${travelDistance}px` } as CSSProperties}
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </section>
  );
}
