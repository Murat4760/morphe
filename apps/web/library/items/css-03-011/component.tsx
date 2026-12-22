"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from "react";

import "./rotary-knob.css";

export type RotaryKnobElement = HTMLDivElement & {
  value: number;
  setValue: (value: number) => void;
  _knob?: boolean;
};

export interface RotaryKnobProps {
  min: number;
  max: number;
  step?: number;
  major?: number;
  value?: number;
  defaultValue?: number;
  unit?: string;
  ariaLabel: string;
  ariaDescribedBy?: string;
  fallback?: string;
  className?: string;
  style?: CSSProperties;
  onInput?: (value: number) => void;
  onChange?: (value: number) => void;
}

const SWEEP = 270;
const PULL = 0.3;
const NS = "http://www.w3.org/2000/svg";
const SPRING_LINEAR = "linear(0, 0.039, 0.14, 0.282, 0.444, 0.61, 0.767, 0.905, 1.018, 1.104, 1.162, 1.195, 1.205, 1.198, 1.178, 1.149, 1.116, 1.082, 1.05, 1.021, 0.998, 0.98, 0.967, 0.96, 0.958, 0.959, 0.963, 0.969, 0.976, 0.983, 0.989, 0.995, 1)";
const SPRING_FALLBACK = "cubic-bezier(.3, 1.6, .5, 1)";

function svg(tag: string, attrs: Record<string, string | number>) {
  const element = document.createElementNS(NS, tag);
  for (const key in attrs) element.setAttribute(key, String(attrs[key]));
  return element;
}

function polar(angle: number, radius: number) {
  const theta = ((angle - 90) * Math.PI) / 180;
  return [100 + radius * Math.cos(theta), 100 + radius * Math.sin(theta)];
}

function arc(a0: number, a1: number, radius: number) {
  const p0 = polar(a0, radius);
  const p1 = polar(a1, radius);
  return `M${p0[0].toFixed(2)} ${p0[1].toFixed(2)} A${radius} ${radius} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`;
}

function setupKnob(el: RotaryKnobElement) {
  if (el._knob) return () => undefined;
  const min = Number(el.dataset.min);
  const max = Number(el.dataset.max);
  const step = Number(el.dataset.step) || 1;
  const major = Number(el.dataset.major) || step * 2;
  const decimals = (String(step).split(".")[1] || "").length;
  const unit = el.dataset.unit || "";
  const count = Math.round((max - min) / step);
  const per = SWEEP / count;
  const reduceMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduce = {
    get matches() {
      return reduceMedia.matches && !el.closest("[data-preview-item]");
    },
  };
  const spring = CSS.supports("animation-timing-function: linear(0, 1)") ? SPRING_LINEAR : SPRING_FALLBACK;

  const clampValue = (next: number) =>
    Math.min(max, Math.max(min, Math.round((next - min) / step) * step + min));
  const angleOf = (next: number) => -SWEEP / 2 + ((next - min) / step) * per;
  const text = (next: number) => next.toFixed(decimals);

  let value = clampValue(Number(el.dataset.value));

  const scale = svg("svg", { class: "knob-scale", viewBox: "0 0 200 200", "aria-hidden": "true" });
  scale.appendChild(svg("path", { class: "knob-track", d: arc(-SWEEP / 2, SWEEP / 2, 93) }));
  const fill = svg("path", {
    class: "knob-fill",
    d: arc(-SWEEP / 2, SWEEP / 2, 93),
    pathLength: "1",
  });
  scale.appendChild(fill);
  const ticks: SVGLineElement[] = [];
  for (let index = 0; index <= count; index += 1) {
    const tickValue = min + index * step;
    const angle = -SWEEP / 2 + index * per;
    const big = Math.abs(tickValue / major - Math.round(tickValue / major)) < 1e-6;
    const p0 = polar(angle, big ? 79 : 82);
    const p1 = polar(angle, 86);
    const tick = svg("line", {
      class: `knob-tick${big ? " is-major" : ""}`,
      x1: p0[0].toFixed(2),
      y1: p0[1].toFixed(2),
      x2: p1[0].toFixed(2),
      y2: p1[1].toFixed(2),
    }) as SVGLineElement;
    scale.appendChild(tick);
    ticks.push(tick);
    if (big) {
      const point = polar(angle, 69);
      const label = svg("text", {
        class: "knob-num",
        x: point[0].toFixed(2),
        y: point[1].toFixed(2),
      });
      label.textContent = String(tickValue);
      scale.appendChild(label);
    }
  }

  const cap = document.createElement("span");
  cap.className = "knob-cap";
  cap.setAttribute("aria-hidden", "true");
  cap.innerHTML = '<span class="knob-grip"></span><span class="knob-mark"></span>';
  const light = document.createElement("span");
  light.className = "knob-light";
  light.setAttribute("aria-hidden", "true");
  el.textContent = "";
  el.append(scale, cap, light);
  el.setAttribute("aria-valuemin", String(min));
  el.setAttribute("aria-valuemax", String(max));
  el._knob = true;

  let shown = angleOf(value);
  let animation: Animation | null = null;
  let followFrame = 0;
  let destroyed = false;

  const render = (current: number, angle: number) => {
    cap.style.rotate = `${angle}deg`;
    fill.style.strokeDasharray = `${((angle + SWEEP / 2) / SWEEP).toFixed(4)} 2`;
    ticks.forEach((tick, index) => {
      tick.classList.toggle("is-on", index <= Math.round((current - min) / step));
    });
  };

  const setValue = (next: number, fire: boolean) => {
    const clean = clampValue(next);
    if (clean === value) return false;
    value = clean;
    el.value = clean;
    el.setAttribute("aria-valuenow", String(clean));
    el.setAttribute("aria-valuetext", text(clean) + unit);
    el.dataset.value = String(clean);
    if (fire) el.dispatchEvent(new CustomEvent("input", { bubbles: true, detail: clean }));
    return true;
  };

  const settle = () => {
    const to = angleOf(value);
    if (animation) {
      animation.cancel();
      animation = null;
    }
    if (followFrame) {
      cancelAnimationFrame(followFrame);
      followFrame = 0;
    }
    if (!reduce.matches && cap.animate && Math.abs(to - shown) > 0.1) {
      animation = cap.animate([{ rotate: `${shown}deg` }, { rotate: `${to}deg` }], {
        duration: 260,
        easing: spring,
      });
      const start = shown;
      const startedAt = performance.now();
      const follow = (now: number) => {
        if (destroyed) return;
        const progress = Math.min(1, (now - startedAt) / 260);
        fill.style.strokeDasharray = `${(((start + (to - start) * progress) + SWEEP / 2) / SWEEP).toFixed(4)} 2`;
        if (progress < 1 && animation) followFrame = requestAnimationFrame(follow);
        else followFrame = 0;
      };
      follow(startedAt);
    }
    shown = to;
    render(value, to);
  };

  render(value, shown);
  el.classList.add("is-ready");
  el.value = value;
  el.setAttribute("aria-valuenow", String(value));
  el.setAttribute("aria-valuetext", text(value) + unit);
  el.setValue = (next: number) => {
    if (setValue(next, false)) settle();
  };

  let drag: { last: number; raw: number; id: number } | null = null;
  const pointerAngle = (event: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    return { angle: (Math.atan2(dx, -dy) * 180) / Math.PI, distance: Math.hypot(dx, dy), radius: rect.width / 2 };
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const point = pointerAngle(event);
    event.preventDefault();
    el.focus({ preventScroll: true });
    if (animation) {
      animation.cancel();
      animation = null;
    }
    drag = { last: point.angle, raw: shown, id: event.pointerId };
    el.setPointerCapture(event.pointerId);
    el.classList.add("is-turning");
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const point = pointerAngle(event);
    if (point.distance < point.radius * 0.12) return;
    let delta = point.angle - drag.last;
    if (delta > 180) delta -= 360;
    else if (delta < -180) delta += 360;
    drag.last = point.angle;
    drag.raw = Math.max(-SWEEP / 2, Math.min(SWEEP / 2, drag.raw + delta));
    const notchIndex = Math.round((drag.raw + SWEEP / 2) / per);
    const notch = -SWEEP / 2 + notchIndex * per;
    shown = reduce.matches ? notch : notch + (drag.raw - notch) * PULL;
    setValue(min + notchIndex * step, true);
    render(value, shown);
  };

  const endDrag = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    drag = null;
    el.classList.remove("is-turning");
    settle();
    el.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: value }));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    let next = value;
    const big = Math.max(step, major);
    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
        next += step;
        break;
      case "ArrowDown":
      case "ArrowLeft":
        next -= step;
        break;
      case "PageUp":
        next += big;
        break;
      case "PageDown":
        next -= big;
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = max;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (setValue(next, true)) {
      settle();
      el.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: value }));
    } else if (!reduce.matches && cap.animate) {
      const direction = next > value ? 1 : -1;
      cap.animate(
        [{ rotate: `${shown}deg` }, { rotate: `${shown + direction * 2.5}deg` }, { rotate: `${shown}deg` }],
        { duration: 180, easing: "ease-out" },
      );
    }
  };

  el.addEventListener("pointerdown", onPointerDown);
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", endDrag);
  el.addEventListener("pointercancel", endDrag);
  el.addEventListener("keydown", onKeyDown);

  return () => {
    destroyed = true;
    drag = null;
    if (animation) animation.cancel();
    if (followFrame) cancelAnimationFrame(followFrame);
    el.removeEventListener("pointerdown", onPointerDown);
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerup", endDrag);
    el.removeEventListener("pointercancel", endDrag);
    el.removeEventListener("keydown", onKeyDown);
    el.classList.remove("is-turning", "is-ready");
    el.textContent = "";
    delete el._knob;
  };
}

const RotaryKnob = forwardRef<RotaryKnobElement, RotaryKnobProps>(function RotaryKnob(
  {
    min,
    max,
    step = 1,
    major,
    value,
    defaultValue,
    unit = "",
    ariaLabel,
    ariaDescribedBy,
    fallback,
    className = "",
    style,
    onInput,
    onChange,
  },
  forwardedRef,
) {
  const rootRef = useRef<RotaryKnobElement>(null);
  const inputRef = useRef(onInput);
  const changeRef = useRef(onChange);
  inputRef.current = onInput;
  changeRef.current = onChange;

  useImperativeHandle(forwardedRef, () => rootRef.current as RotaryKnobElement, []);

  const mountValue = useRef(value ?? defaultValue ?? min).current;

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const teardown = setupKnob(element);
    const input = (event: Event) => inputRef.current?.((event as CustomEvent<number>).detail);
    const change = (event: Event) => changeRef.current?.((event as CustomEvent<number>).detail);
    element.addEventListener("input", input);
    element.addEventListener("change", change);
    return () => {
      element.removeEventListener("input", input);
      element.removeEventListener("change", change);
      teardown();
    };
  }, [min, max, step, major, mountValue, unit]);

  useEffect(() => {
    const element = rootRef.current;
    if (element && value !== undefined) element.setValue?.(value);
  }, [value]);

  return (
    <div
      ref={rootRef}
      className={`knob${className ? ` ${className}` : ""}`}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      data-min={min}
      data-max={max}
      data-step={step}
      data-major={major}
      data-value={mountValue}
      data-unit={unit}
      style={style}
    >
      <span className="knob-fallback">{fallback ?? `Set to ${mountValue}${unit}`}</span>
    </div>
  );
});

export default RotaryKnob;
