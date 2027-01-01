"use client";

import { Moon, Sun } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import "./day-evening-switch.css";

export type TransitionVariant =
  | "circle"
  | "square"
  | "triangle"
  | "diamond"
  | "hexagon"
  | "rectangle"
  | "star";

export type DayEveningTheme = "day" | "evening";
type DayEveningChildren = ReactNode | ((theme: DayEveningTheme) => ReactNode);

type Reveal = {
  theme: DayEveningTheme;
  clipPath: [string, string];
  key: number;
};

export interface DayEveningSwitchProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  duration?: number;
  variant?: TransitionVariant;
  /** When true, the transition expands from the container center instead of the button center. */
  fromCenter?: boolean;
  /** Controlled theme value. */
  theme?: DayEveningTheme;
  defaultTheme?: DayEveningTheme;
  /** Called on toggle. Pair with `theme` for controlled usage. */
  onThemeChange?: (theme: DayEveningTheme) => void;
  children?: DayEveningChildren;
  buttonClassName?: string;
  contentClassName?: string;
}

function polygonCollapsed(point: string, vertexCount: number): string {
  const pairs = Array.from({ length: vertexCount }, () => point).join(", ");
  return `polygon(${pairs})`;
}

// All coordinates are percentages of the snapshot reference box: Chrome 150
// renders absolute px clip-path coordinates on ::view-transition-new(root)
// unscaled on fractional display scales (e.g. Windows 150%) for the first
// transition after load, so px values land at the wrong position (#989).
function getThemeTransitionClipPaths(
  variant: TransitionVariant,
  cx: number,
  cy: number,
  maxRadius: number,
  viewportWidth: number,
  viewportHeight: number
): [string, string] {
  const toX = (x: number) => `${(x / viewportWidth) * 100}%`;
  const toY = (y: number) => `${(y / viewportHeight) * 100}%`;
  const point = (x: number, y: number) => `${toX(x)} ${toY(y)}`;
  // circle() percentage radii resolve against hypot(w, h) / sqrt(2) of the reference box.
  const toRadius = (r: number) =>
    `${(r / (Math.hypot(viewportWidth, viewportHeight) / Math.SQRT2)) * 100}%`;

  switch (variant) {
    case "circle":
      return [
        `circle(0% at ${point(cx, cy)})`,
        `circle(${toRadius(maxRadius)} at ${point(cx, cy)})`,
      ];
    case "square": {
      const halfW = Math.max(cx, viewportWidth - cx);
      const halfH = Math.max(cy, viewportHeight - cy);
      const halfSide = Math.max(halfW, halfH) * 1.05;
      const end = [
        point(cx - halfSide, cy - halfSide),
        point(cx + halfSide, cy - halfSide),
        point(cx + halfSide, cy + halfSide),
        point(cx - halfSide, cy + halfSide),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 4), `polygon(${end})`];
    }
    case "triangle": {
      const scale = maxRadius * 2.2;
      const dx = (Math.sqrt(3) / 2) * scale;
      const verts = [
        point(cx, cy - scale),
        point(cx + dx, cy + 0.5 * scale),
        point(cx - dx, cy + 0.5 * scale),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 3), `polygon(${verts})`];
    }
    case "diamond": {
      // Slightly larger than the view-transition circle radius so axis-aligned coverage matches the circle reveal.
      const R = maxRadius * Math.SQRT2;
      const end = [
        point(cx, cy - R),
        point(cx + R, cy),
        point(cx, cy + R),
        point(cx - R, cy),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 4), `polygon(${end})`];
    }
    case "hexagon": {
      const R = maxRadius * Math.SQRT2;
      const verts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        verts.push(point(cx + R * Math.cos(a), cy + R * Math.sin(a)));
      }
      return [
        polygonCollapsed(point(cx, cy), 6),
        `polygon(${verts.join(", ")})`,
      ];
    }
    case "rectangle": {
      const halfW = Math.max(cx, viewportWidth - cx);
      const halfH = Math.max(cy, viewportHeight - cy);
      const end = [
        point(cx - halfW, cy - halfH),
        point(cx + halfW, cy - halfH),
        point(cx + halfW, cy + halfH),
        point(cx - halfW, cy + halfH),
      ].join(", ");
      return [polygonCollapsed(point(cx, cy), 4), `polygon(${end})`];
    }
    case "star": {
      // Small overscan so the last frames never leave a 1px seam before the transition group ends.
      const R = maxRadius * Math.SQRT2 * 1.03;
      const innerRatio = 0.42;
      const starPolygon = (radius: number) => {
        const verts: string[] = [];
        for (let i = 0; i < 5; i++) {
          const outerA = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
          verts.push(
            point(
              cx + radius * Math.cos(outerA),
              cy + radius * Math.sin(outerA)
            )
          );
          const innerA = outerA + Math.PI / 5;
          verts.push(
            point(
              cx + radius * innerRatio * Math.cos(innerA),
              cy + radius * innerRatio * Math.sin(innerA)
            )
          );
        }
        return `polygon(${verts.join(", ")})`;
      };
      const startR = Math.max(2, R * 0.025);
      return [starPolygon(startR), starPolygon(R)];
    }
    default:
      return [
        `circle(0% at ${point(cx, cy)})`,
        `circle(${toRadius(maxRadius)} at ${point(cx, cy)})`,
      ];
  }
}

export default function DayEveningSwitch({
  duration = 400,
  variant,
  fromCenter = false,
  theme,
  defaultTheme = "day",
  onThemeChange,
  children,
  buttonClassName,
  contentClassName,
  className,
  ...props
}: DayEveningSwitchProps) {
  const shape = variant ?? "circle";
  const isControlled = theme !== undefined;
  const [internalTheme, setInternalTheme] = useState<DayEveningTheme>(defaultTheme);
  const logicalTheme = theme ?? internalTheme;
  const [settledTheme, setSettledTheme] = useState<DayEveningTheme>(logicalTheme);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const scopeRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const transitionKeyRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const activeAnimRef = useRef<Animation | null>(null);

  const cancelAnim = useCallback(() => {
    activeAnimRef.current?.cancel();
    activeAnimRef.current = null;
  }, []);

  const finishReveal = useCallback(
    (next: DayEveningTheme) => {
      setSettledTheme(next);
      setReveal(null);
      isTransitioningRef.current = false;
      activeAnimRef.current = null;
    },
    []
  );

  const beginThemeChange = useCallback(
    (next: DayEveningTheme) => {
      if (isTransitioningRef.current) return;
      if (next === settledTheme && !reveal) return;

      if (!isControlled) setInternalTheme(next);
      onThemeChange?.(next);

      const scope = scopeRef.current;
      const button = buttonRef.current;
      const reduced = Boolean(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
          !scope?.closest("[data-preview-item]")
      );

      if (!scope || reduced || duration <= 0) {
        setSettledTheme(next);
        return;
      }

      const rect = scope.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) {
        setSettledTheme(next);
        return;
      }

      let x: number;
      let y: number;
      if (fromCenter || !button) {
        x = rect.width / 2;
        y = rect.height / 2;
      } else {
        const buttonRect = button.getBoundingClientRect();
        x = buttonRect.left - rect.left + buttonRect.width / 2;
        y = buttonRect.top - rect.top + buttonRect.height / 2;
      }

      const maxRadius = Math.hypot(
        Math.max(x, rect.width - x),
        Math.max(y, rect.height - y)
      );
      const clipPath = getThemeTransitionClipPaths(
        shape,
        x,
        y,
        maxRadius,
        rect.width,
        rect.height
      );

      cancelAnim();
      isTransitioningRef.current = true;
      transitionKeyRef.current += 1;
      setReveal({ theme: next, clipPath, key: transitionKeyRef.current });
    },
    [cancelAnim, duration, fromCenter, isControlled, onThemeChange, reveal, settledTheme, shape]
  );

  useEffect(() => {
    if (logicalTheme !== settledTheme && !reveal) beginThemeChange(logicalTheme);
  }, [beginThemeChange, logicalTheme, reveal, settledTheme]);

  useEffect(() => {
    if (!reveal) return undefined;
    const layer = revealRef.current;
    if (!layer || typeof layer.animate !== "function") {
      finishReveal(reveal.theme);
      return undefined;
    }

    const animation = layer.animate(
      {
        clipPath: reveal.clipPath,
      },
      {
        duration,
        // Star: linear avoids easing overshoot that fights polygon interpolation at t→1.
        easing: shape === "star" ? "linear" : "ease-in-out",
        fill: "forwards",
      }
    );
    activeAnimRef.current = animation;
    animation.finished
      .then(() => {
        if (activeAnimRef.current === animation) finishReveal(reveal.theme);
      })
      .catch(() => {});

    return () => {
      if (activeAnimRef.current === animation) activeAnimRef.current = null;
      animation.cancel();
    };
  }, [duration, finishReveal, reveal, shape]);

  useEffect(() => cancelAnim, [cancelAnim]);

  const toggleTheme = useCallback(() => {
    beginThemeChange(logicalTheme === "evening" ? "day" : "evening");
  }, [beginThemeChange, logicalTheme]);

  const renderChildren = (mode: DayEveningTheme) =>
    typeof children === "function" ? children(mode) : children;

  return (
    <div
      {...props}
      ref={scopeRef}
      className={cn("des-scope", className)}
      data-theme={logicalTheme}
    >
      <div className="des-layer des-layer-base" data-theme={settledTheme}>
        <div className={cn("des-content", contentClassName)}>{renderChildren(settledTheme)}</div>
      </div>
      {reveal ? (
        <div
          key={reveal.key}
          ref={revealRef}
          aria-hidden="true"
          className="des-layer des-layer-reveal"
          data-theme={reveal.theme}
          inert
          style={{ clipPath: reveal.clipPath[0] }}
        >
          <div className={cn("des-content", contentClassName)}>{renderChildren(reveal.theme)}</div>
        </div>
      ) : null}
      <button
        type="button"
        ref={buttonRef}
        aria-pressed={logicalTheme === "evening"}
        className={cn("des-toggle", buttonClassName)}
        onClick={toggleTheme}
      >
        {logicalTheme === "evening" ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
        <span className="sr-only">
          {logicalTheme === "evening" ? "Switch to the day theme" : "Switch to the evening theme"}
        </span>
      </button>
    </div>
  );
}
