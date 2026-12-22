"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from "react";

import "./style.css";

export interface FoldOutDirectionsHandle {
  set: (value: number) => void;
  readonly value: number;
}

export interface FoldOutDirectionsProps {
  panels?: number;
  initialValue?: number;
  ariaLabel: string;
  ariaDescribedBy?: string;
  children: ReactNode;
  onFoldChange?: (value: number) => void;
}

type Panel = HTMLDivElement & { _f?: number };
type MapfoldElement = HTMLDivElement & { mapfold?: FoldOutDirectionsHandle };
type MapfoldInstance = FoldOutDirectionsHandle & { destroy: () => void };

const RAD = Math.PI / 180;
const W = 9;
const Z = 0.5;
const PAPER = 1.2;

function clamp(x: number, a: number, b: number) {
  return x < a ? a : x > b ? b : x;
}

function createMapfold(el: MapfoldElement, onFoldChange?: (value: number) => void): MapfoldInstance | null {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const n = Math.max(2, parseInt(el.getAttribute("data-panels") || "4", 10) || 4);
  const folds = n - 1;
  const art = el.firstElementChild;
  if (!art) return null;
  const label = el.getAttribute("aria-label") || "Folded map";

  const shadow = document.createElement("div");
  shadow.className = "mapfold-shadow";
  const sheet = document.createElement("div");
  sheet.className = "mapfold-sheet";
  const panels: Panel[] = [];
  let parent: HTMLElement = sheet;
  for (let i = 0; i < n; i += 1) {
    const p = document.createElement("div") as Panel;
    const face = document.createElement("div");
    const win = document.createElement("div");
    const back = document.createElement("div");
    p.className = "mapfold-panel";
    face.className = "mapfold-face";
    win.className = "mapfold-win";
    back.className = "mapfold-back";
    p.style.setProperty("--i", String(i));
    const copy = i === 0 ? art : art.cloneNode(true);
    win.appendChild(copy);
    face.appendChild(win);
    p.appendChild(face);
    p.appendChild(back);
    parent.appendChild(p);
    panels.push(p);
    parent = p;
  }
  el.appendChild(shadow);
  el.appendChild(sheet);
  el.style.setProperty("--mapfold-n", String(n));
  el.classList.add("is-live");

  el.setAttribute("role", "slider");
  el.setAttribute("tabindex", "0");
  el.setAttribute("aria-label", label);
  el.setAttribute("aria-valuemin", "0");
  el.setAttribute("aria-valuemax", String(folds));

  let w = 0;
  function measure() {
    w = el.clientWidth / n;
    el.style.setProperty("--mapfold-w", `${w}px`);
    const win = panels[0].querySelector(".mapfold-win") as HTMLElement | null;
    el.style.setProperty("--mapfold-h", `${win?.offsetHeight ?? 0}px`);
  }

  let u = clamp(parseFloat(el.getAttribute("data-value") || "0") || 0, 0, folds);
  let target = u;
  let goal = u;
  let v = 0;
  let raf = 0;
  let last = 0;

  function paint() {
    let b = 0;
    let x = 0;
    let reach = w;
    for (let k = 1; k < n; k += 1) {
      const f = clamp(k - u, k === folds ? -0.06 : 0, 1);
      panels[k]._f = f;
    }
    for (let k = 0; k < n; k += 1) {
      const p = panels[k];
      if (k > 0) {
        const f = p._f ?? 0;
        let inside = 0;
        for (let j = k + 1; j < n; j += 1) inside += Math.max(0, panels[j]._f ?? 0);
        const c = f * 180;
        b += c;
        p.style.setProperty("--crease", `${c.toFixed(2)}deg`);
        p.style.setProperty("--dz", `${(-PAPER * (1 + inside) * Math.max(0, f)).toFixed(2)}px`);
      }
      p.style.setProperty("--turn", `${b.toFixed(2)}deg`);
      x += w * Math.cos(b * RAD);
      reach = Math.max(reach, x);
    }
    el.style.setProperty("--mapfold-reach", `${reach.toFixed(1)}px`);
  }

  function announce() {
    const t = Math.round(goal);
    el.setAttribute("aria-valuenow", String(t));
    el.setAttribute(
      "aria-valuetext",
      t === 0 ? "Folded" : t === folds ? "Fully open" : `${t} of ${folds} folds open`,
    );
  }

  function rest() {
    raf = 0;
    last = 0;
    v = 0;
    u = target = goal;
    paint();
    el.dispatchEvent(new CustomEvent("foldchange", { detail: { value: Math.round(goal) } }));
    onFoldChange?.(Math.round(goal));
  }

  function frame(t: number) {
    const dt = Math.min(0.032, last ? (t - last) / 1000 : 1 / 60);
    last = t;
    const q = dt / 4;
    for (let s = 0; s < 4; s += 1) {
      v += (-W * W * (u - target) - 2 * Z * W * v) * q;
      u += v * q;
    }
    if (target !== goal && Math.abs(u - target) < 0.3) target += goal > target ? 1 : -1;
    if (target === goal && Math.abs(u - target) < 0.0015 && Math.abs(v) < 0.01) {
      rest();
      return;
    }
    paint();
    raf = requestAnimationFrame(frame);
  }

  function go(to: number) {
    goal = clamp(Math.round(to), 0, folds);
    target = goal > u ? Math.min(goal, Math.floor(u + 0.7) + 1) : goal < u ? Math.max(goal, Math.ceil(u - 0.7) - 1) : goal;
    announce();
    if (reduce.matches) {
      cancelAnimationFrame(raf);
      rest();
      return;
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  let drag: {
    x: number;
    u: number;
    moved: boolean;
    vx: number;
    px: number;
    pt: number;
  } | null = null;

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    drag = {
      x: event.clientX,
      u,
      moved: false,
      vx: 0,
      px: event.clientX,
      pt: event.timeStamp,
    };
    el.setPointerCapture(event.pointerId);
    el.classList.add("is-held");
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) > 4) drag.moved = true;
    if (!drag.moved) return;
    const dt = (event.timeStamp - drag.pt) / 1000;
    if (dt > 0) drag.vx = 0.7 * ((event.clientX - drag.px) / dt / w) + 0.3 * drag.vx;
    drag.px = event.clientX;
    drag.pt = event.timeStamp;
    const raw = drag.u + dx / w;
    u = raw < 0 ? raw * 0.25 : raw > folds ? folds + (raw - folds) * 0.25 : raw;
    v = 0;
    paint();
  };

  const release = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    el.classList.remove("is-held");
    if (!d.moved) {
      go(Math.round(goal) >= folds ? 0 : Math.round(goal) + 1);
      return;
    }
    v = reduce.matches ? 0 : clamp(d.vx, -12, 12);
    go(u + v * 0.14);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const t = Math.round(goal);
    let to: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") to = t + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") to = t - 1;
    else if (event.key === "Home") to = 0;
    else if (event.key === "End") to = folds;
    else if (event.key === "Enter" || event.key === " ") to = t >= folds ? 0 : folds;
    if (to === null) return;
    event.preventDefault();
    go(to);
  };

  el.addEventListener("pointerdown", onPointerDown);
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", release);
  el.addEventListener("pointercancel", release);
  el.addEventListener("keydown", onKeyDown);

  const resizeObserver = window.ResizeObserver
    ? new ResizeObserver(() => {
        measure();
        paint();
      })
    : null;
  resizeObserver?.observe(el);
  measure();
  announce();
  paint();

  const instance: MapfoldInstance = {
    set: go,
    get value() {
      return Math.round(goal);
    },
    destroy() {
      cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", release);
      el.removeEventListener("pointercancel", release);
      el.removeEventListener("keydown", onKeyDown);
      el.classList.remove("is-live", "is-held");
      el.removeAttribute("role");
      el.removeAttribute("tabindex");
      el.removeAttribute("aria-valuemin");
      el.removeAttribute("aria-valuemax");
      el.removeAttribute("aria-valuenow");
      el.removeAttribute("aria-valuetext");
      el.style.removeProperty("--mapfold-n");
      el.style.removeProperty("--mapfold-w");
      el.style.removeProperty("--mapfold-h");
      el.style.removeProperty("--mapfold-reach");
      el.replaceChildren(art);
      delete el.mapfold;
    },
  };
  el.mapfold = instance;
  return instance;
}

const FoldOutDirections = forwardRef<FoldOutDirectionsHandle, FoldOutDirectionsProps>(
  function FoldOutDirections({
    panels = 4,
    initialValue = 0,
    ariaLabel,
    ariaDescribedBy,
    children,
    onFoldChange,
  }, ref) {
    const rootRef = useRef<MapfoldElement>(null);
    const instanceRef = useRef<MapfoldInstance | null>(null);
    const changeRef = useRef(onFoldChange);

    useEffect(() => {
      changeRef.current = onFoldChange;
    }, [onFoldChange]);

    useEffect(() => {
      const root = rootRef.current;
      if (!root || instanceRef.current) return undefined;
      instanceRef.current = createMapfold(root, (value) => changeRef.current?.(value));
      return () => {
        instanceRef.current?.destroy();
        instanceRef.current = null;
      };
    }, [panels]);

    useImperativeHandle(ref, () => ({
      set: (value: number) => instanceRef.current?.set(value),
      get value() {
        return instanceRef.current?.value ?? initialValue;
      },
    }), [initialValue]);

    return (
      <div
        ref={rootRef}
        className="mapfold"
        data-panels={panels}
        data-value={initialValue}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
      >
        {children}
      </div>
    );
  },
);

export default FoldOutDirections;
