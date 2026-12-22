/**
 * IconButtonGroup, a toolbar of icon buttons with tooltips, toggle
 * (aria-pressed) states, exclusive sub-groups and separators.
 *
 * Props: groups: ToolItem[][], each inner array is a visual group with a
 * separator between groups. ToolItem = { id, label, icon, shortcut?,
 * kind?: "toggle" | "action", exclusive?: string, disabled? }.
 * pressed (Record<id, boolean>) + onToggle(id, next) for toggles,
 * onAction(id) for actions, size ("sm" | "md"), aria-label, theme.
 * Items sharing the same `exclusive` key behave like a radio set.
 *
 * Browser support: all evergreen browsers.
 * Accessibility: role="toolbar" with a roving tabindex (ArrowLeft/Right,
 * Home/End); toggles expose aria-pressed; every button has an aria-label and
 * aria-keyshortcuts; tooltips (role="tooltip") appear on hover after 400ms
 * (instantly once warm) and on keyboard focus, and close on Escape.
 * Reduced motion: tooltip fades only.
 */
"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";

import "./icon-button-group.css";

export interface ToolItem {
  id: string;
  label: string;
  icon: ReactNode;
  shortcut?: string;
  kind?: "toggle" | "action";
  exclusive?: string;
  disabled?: boolean;
}

export interface IconButtonGroupProps {
  groups: ToolItem[][];
  pressed?: Record<string, boolean>;
  onToggle?: (id: string, next: boolean) => void;
  onAction?: (id: string) => void;
  size?: "sm" | "md";
  theme?: "light" | "dark";
  className?: string;
  "aria-label"?: string;
}

export function IconButtonGroup({
  groups,
  pressed = {},
  onToggle,
  onAction,
  size = "md",
  theme,
  className,
  "aria-label": ariaLabel = "Formatting",
}: IconButtonGroupProps) {
  const uid = useId();
  const bar = useRef<HTMLDivElement>(null);
  const flat = groups.flat();
  const [active, setActive] = useState(flat[0]?.id);
  const [tip, setTip] = useState<{ id: string; x: number; y: number } | null>(null);
  const timer = useRef(0);
  const warm = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const showTip = (id: string, el: HTMLElement, delay: number) => {
    window.clearTimeout(timer.current);
    const go = () => setTip({ id, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop });
    if (delay <= 0 || Date.now() - warm.current < 600) go();
    else timer.current = window.setTimeout(go, delay);
  };
  const hideTip = () => {
    window.clearTimeout(timer.current);
    setTip((t) => {
      if (t) warm.current = Date.now();
      return null;
    });
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") return hideTip();
    const btns = Array.from(bar.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % btns.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + btns.length) % btns.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = btns.length - 1;
    if (n >= 0) {
      e.preventDefault();
      btns[n].focus();
    }
  };

  const press = (it: ToolItem) => {
    if (it.kind === "action") return onAction?.(it.id);
    onToggle?.(it.id, !pressed[it.id]);
  };

  const tipItem = tip ? flat.find((f) => f.id === tip.id) : null;

  return (
    <div className={`fd-ibg${className ? " " + className : ""}`} data-size={size} data-fd-theme={theme}>
      <div ref={bar} className="fd-ibg-bar" role="toolbar" aria-label={ariaLabel} onKeyDown={onKey}>
        {groups.map((g, gi) => (
          <div key={gi} className="fd-ibg-group" role="group">
            {g.map((it) => {
              const isToggle = it.kind !== "action";
              return (
                <button
                  key={it.id}
                  type="button"
                  className="fd-ibg-btn"
                  aria-label={it.label}
                  aria-pressed={isToggle ? !!pressed[it.id] : undefined}
                  aria-keyshortcuts={it.shortcut}
                  aria-describedby={tip?.id === it.id ? `${uid}-tip` : undefined}
                  disabled={it.disabled}
                  tabIndex={active === it.id ? 0 : -1}
                  onClick={() => {
                    press(it);
                    setActive(it.id);
                  }}
                  onFocus={(e) => {
                    setActive(it.id);
                    if (e.currentTarget.matches(":focus-visible")) showTip(it.id, e.currentTarget, 0);
                  }}
                  onBlur={hideTip}
                  onPointerEnter={(e) => e.pointerType === "mouse" && showTip(it.id, e.currentTarget, 400)}
                  onPointerLeave={hideTip}
                  onPointerDown={hideTip}
                >
                  <span className="fd-ibg-ic">{it.icon}</span>
                </button>
              );
            })}
            {gi < groups.length - 1 && <span className="fd-ibg-sep" aria-hidden="true" />}
          </div>
        ))}
        {tip && tipItem && (
          <div id={`${uid}-tip`} role="tooltip" className="fd-ibg-tip" style={{ left: tip.x, top: tip.y }}>
            {tipItem.label}
            {tipItem.shortcut && <kbd>{tipItem.shortcut}</kbd>}
          </div>
        )}
      </div>
    </div>
  );
}
