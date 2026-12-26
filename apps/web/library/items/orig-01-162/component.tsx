"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

import "./three-stage-job-photos.css";

export type JobPhotoStage = {
  id: string;
  label: string;
  days: string;
  work: string;
  alt: string;
  image?: {
    src: string;
    width: number;
    height: number;
  };
  visual?: ReactNode;
};

type ThreeStageJobPhotosProps = {
  stages: JobPhotoStage[];
  title?: string;
  note?: string;
  defaultIndex?: number;
  selectedIndex?: number;
  onSelect?: (index: number) => void;
  autoDemo?: boolean;
  className?: string;
};

function wrap(index: number, count: number) {
  if (!count) return 0;
  return ((index % count) + count) % count;
}

function useSelfDrivePermission(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function ThreeStageJobPhotos({
  stages,
  title = "Job stages",
  note,
  defaultIndex = 0,
  selectedIndex,
  onSelect,
  autoDemo = false,
  className = "",
}: ThreeStageJobPhotosProps) {
  const rootRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timersRef = useRef<number[]>([]);
  const selfDrive = useSelfDrivePermission(rootRef);
  const shownStages = stages.slice(0, 3);
  const count = shownStages.length;
  const controlled = typeof selectedIndex === "number";
  const [innerIndex, setInnerIndex] = useState(wrap(defaultIndex, count));
  const active = wrap(controlled ? selectedIndex : innerIndex, count);

  const choose = useCallback(
    (index: number) => {
      if (!count) return;
      const next = wrap(index, count);
      if (!controlled) setInnerIndex(next);
      onSelect?.(next);
    },
    [controlled, count, onSelect],
  );

  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  }, [choose]);

  const stopAuto = useCallback(() => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!autoDemo || selfDrive !== true || count < 2) return undefined;
    const timers = [1, 2].map((step, index) =>
      window.setTimeout(() => chooseRef.current(step), 520 + index * 620),
    );
    timersRef.current = timers;
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
      if (timersRef.current === timers) timersRef.current = [];
    };
  }, [autoDemo, count, selfDrive]);

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, []);

  if (!count) {
    return (
      <section className={`tsp ${className}`.trim()} aria-label={title}>
        <div className="tsp-empty">No job stages are published.</div>
      </section>
    );
  }

  const moveByKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = active + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = active - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = count - 1;
    if (next === null) return;
    event.preventDefault();
    const wrapped = wrap(next, count);
    choose(wrapped);
    buttonRefs.current[wrapped]?.focus();
  };

  const activeStage = shownStages[active];

  return (
    <section
      ref={rootRef}
      className={`tsp ${className}`.trim()}
      aria-label={title}
      onKeyDownCapture={stopAuto}
      onPointerDownCapture={stopAuto}
    >
      <div className="tsp-frame">
        <div className="tsp-visuals" role="img" aria-label={activeStage.alt}>
          {shownStages.map((stage, index) => (
            <div className="tsp-visual" data-active={index === active ? "true" : "false"} aria-hidden="true" key={stage.id}>
              {stage.image ? (
                <img
                  src={stage.image.src}
                  width={stage.image.width}
                  height={stage.image.height}
                  alt=""
                  draggable={false}
                />
              ) : (
                stage.visual
              )}
            </div>
          ))}
        </div>

        <div className="tsp-topline">
          <strong>{title}</strong>
          {note && <span>{note}</span>}
        </div>

        <div className="tsp-panel">
          <div className="tsp-stops" role="radiogroup" aria-label="Job stage" onKeyDown={moveByKey}>
            {shownStages.map((stage, index) => {
              const selected = index === active;
              return (
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  className="tsp-stop"
                  data-selected={selected ? "true" : "false"}
                  ref={(element) => {
                    buttonRefs.current[index] = element;
                  }}
                  key={stage.id}
                  onClick={() => choose(index)}
                >
                  <span>{stage.label}</span>
                  <small>{stage.days}</small>
                </button>
              );
            })}
          </div>
          <p className="tsp-work" aria-live="polite">
            <span>{activeStage.label}</span>
            <span>{activeStage.days}</span>
            <span>{activeStage.work}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
