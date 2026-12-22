"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import "./door-reveal.css";

type DoorSide = "l" | "r";
type Spring = { w: number; z: number };
type DoorState = {
  a: number;
  v: number;
  target: number;
  sp: Spring;
  at: number;
};
type Doors = Record<DoorSide, DoorState>;
type DragState = {
  side: DoorSide;
  x: number;
  a0: number;
  moved: boolean;
  px: number;
  pt: number;
  v: number;
  w: number;
};

export type DoorRevealProps = {
  children: ReactNode;
  insideId: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSettled?: (open: boolean) => void;
  openAngle?: number;
  width?: number;
  height?: number;
  reducedMotion?: boolean;
  openLabel?: string;
  closeLabel?: string;
  className?: string;
};

const SWING: Spring = { w: 7.5, z: 0.5 };
const HAND: Spring = { w: 28, z: 1 };
const LAG = 90;
const SIDES: DoorSide[] = ["l", "r"];

function useSystemReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

export function DoorReveal({
  children,
  insideId,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  onSettled,
  openAngle = 104,
  width = 176,
  height = 132,
  reducedMotion: reducedOverride,
  openLabel = "Open the doors",
  closeLabel = "Close the doors",
  className,
}: DoorRevealProps) {
  const controlled = controlledOpen !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const open = controlled ? controlledOpen === true : innerOpen;
  const systemReducedMotion = useSystemReducedMotion();
  const reduceMotion = reducedOverride ?? systemReducedMotion;
  const wayRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const openRef = useRef(open);
  const onOpenChangeRef = useRef(onOpenChange);
  const onSettledRef = useRef(onSettled);
  const frameRef = useRef<(time: number) => void>(() => {});
  const doorsRef = useRef<Doors>({
    l: { a: open ? openAngle : 0, v: 0, target: open ? openAngle : 0, sp: SWING, at: 0 },
    r: { a: open ? openAngle : 0, v: 0, target: open ? openAngle : 0, sp: SWING, at: 0 },
  });

  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
    onSettledRef.current = onSettled;
  }, [onOpenChange, onSettled]);

  const paint = useCallback(() => {
    const way = wayRef.current;
    if (!way) return;
    way.style.setProperty("--door-l", `${doorsRef.current.l.a.toFixed(2)}deg`);
    way.style.setProperty("--door-r", `${doorsRef.current.r.a.toFixed(2)}deg`);
  }, []);

  const finish = useCallback(() => {
    const isOpen = openRef.current;
    wayRef.current?.dispatchEvent(new CustomEvent(isOpen ? "doorsopen" : "doorsclose"));
    onSettledRef.current?.(isOpen);
  }, []);

  const frame = useCallback(
    (time: number) => {
      const dt = Math.min(0.032, lastRef.current ? (time - lastRef.current) / 1000 : 1 / 60);
      lastRef.current = time;
      let moving = false;

      for (const side of SIDES) {
        const door = doorsRef.current[side];
        if (time < door.at) {
          moving = true;
          continue;
        }
        const kk = door.sp.w * door.sp.w;
        const c = 2 * door.sp.z * door.sp.w;
        const q = dt / 4;
        for (let index = 0; index < 4; index += 1) {
          door.v += (-kk * (door.a - door.target) - c * door.v) * q;
          door.a += door.v * q;
        }
        if (Math.abs(door.a - door.target) > 0.05 || Math.abs(door.v) > 0.5) moving = true;
        else {
          door.a = door.target;
          door.v = 0;
        }
      }

      paint();
      if (moving || dragRef.current) {
        rafRef.current = requestAnimationFrame(frameRef.current);
        return;
      }
      rafRef.current = 0;
      lastRef.current = 0;
      finish();
    },
    [finish, paint],
  );

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  const run = useCallback(() => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(frameRef.current);
  }, []);

  const applyOpen = useCallback(
    (next: boolean, first: DoorSide = "l", vel?: Record<DoorSide, number>, notify = true) => {
      openRef.current = next;
      if (!controlled) setInnerOpen(next);
      if (notify) onOpenChangeRef.current?.(next);

      const to = next ? openAngle : 0;
      const doors = doorsRef.current;
      if (reduceMotion) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
        lastRef.current = 0;
        for (const side of SIDES) {
          doors[side].a = to;
          doors[side].target = to;
          doors[side].v = 0;
        }
        paint();
        finish();
        return;
      }

      const now = performance.now();
      const lead = first;
      const other: DoorSide = lead === "l" ? "r" : "l";
      doors[lead].target = to;
      doors[other].target = to;
      doors[lead].sp = SWING;
      doors[other].sp = SWING;
      doors[lead].at = 0;
      doors[other].at = dragRef.current || vel ? 0 : now + LAG;
      if (vel) {
        doors[lead].v = vel[lead];
        doors[other].v = vel[other];
      }
      run();
    },
    [controlled, finish, openAngle, paint, reduceMotion, run],
  );

  useEffect(() => {
    if (controlled && controlledOpen !== undefined && controlledOpen !== openRef.current) {
      applyOpen(controlledOpen, "l", undefined, false);
    }
  }, [controlled, controlledOpen, applyOpen]);

  useEffect(() => {
    if (!reduceMotion) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    lastRef.current = 0;
    const to = openRef.current ? openAngle : 0;
    for (const side of SIDES) {
      doorsRef.current[side].a = to;
      doorsRef.current[side].target = to;
      doorsRef.current[side].v = 0;
    }
    paint();
  }, [reduceMotion, openAngle, paint]);

  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      if (suppressTimerRef.current !== null) window.clearTimeout(suppressTimerRef.current);
    },
    [],
  );

  const requestOpen = useCallback(
    (next: boolean, first: DoorSide = "l", vel?: Record<DoorSide, number>) => {
      if (controlled) {
        onOpenChangeRef.current?.(next);
        return;
      }
      applyOpen(next, first, vel, true);
    },
    [applyOpen, controlled],
  );

  const clickDoors = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    requestOpen(!openRef.current);
  };

  const pointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const side: DoorSide = event.clientX < rect.left + rect.width / 2 ? "l" : "r";
    dragRef.current = {
      side,
      x: event.clientX,
      a0: doorsRef.current[side].a,
      moved: false,
      px: event.clientX,
      pt: event.timeStamp,
      v: 0,
      w: rect.width / 2,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const pointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    drag.moved = true;
    const direction = drag.side === "l" ? -1 : 1;
    const perDeg = drag.w / 90;
    const angle = Math.max(-4, Math.min(openAngle + 8, drag.a0 + (direction * dx) / perDeg));
    const dt = (event.timeStamp - drag.pt) / 1000;
    if (dt > 0) {
      drag.v = 0.6 * ((direction * (event.clientX - drag.px)) / perDeg / dt) + 0.4 * drag.v;
    }
    drag.px = event.clientX;
    drag.pt = event.timeStamp;
    const held = doorsRef.current[drag.side];
    const other = doorsRef.current[drag.side === "l" ? "r" : "l"];
    held.target = angle;
    held.sp = HAND;
    other.target = angle;
    other.sp = SWING;
    other.at = 0;
    run();
  };

  const releasePointer = () => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (!drag.moved) return;
    suppressClickRef.current = true;
    suppressTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      suppressTimerRef.current = null;
    }, 0);
    const doors = doorsRef.current;
    const velocity = Math.max(-600, Math.min(600, drag.v));
    const vel: Record<DoorSide, number> = { l: doors.l.v, r: doors.r.v };
    vel[drag.side] = velocity;
    requestOpen(doors[drag.side].a + velocity * 0.18 > openAngle / 2, drag.side, vel);
  };

  const initialVars = {
    "--door-l": `${open ? openAngle : 0}deg`,
    "--door-r": `${open ? openAngle : 0}deg`,
    "--door-reveal-width": `${width}px`,
    "--door-reveal-height": `${height}px`,
  } as CSSProperties;

  return (
    <div className={className ? `door-reveal ${className}` : "door-reveal"}>
      <div className="doorway" data-open-angle={openAngle} ref={wayRef} style={initialVars}>
        <div className="doorway-inside" id={insideId} inert={!open}>
          {children}
        </div>
        <button
          className="doors"
          type="button"
          aria-expanded={open}
          aria-controls={insideId}
          onClick={clickDoors}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={releasePointer}
          onPointerCancel={releasePointer}
        >
          <span className="doors-label">{open ? closeLabel : openLabel}</span>
          <span className="door door-l" aria-hidden="true">
            <span className="door-face door-front">
              <span className="knob"></span>
            </span>
            <span className="door-face door-edge"></span>
            <span className="door-face door-back"></span>
          </span>
          <span className="door door-r" aria-hidden="true">
            <span className="door-face door-front">
              <span className="knob"></span>
            </span>
            <span className="door-face door-edge"></span>
            <span className="door-face door-back"></span>
          </span>
        </button>
      </div>
    </div>
  );
}

export default DoorReveal;
