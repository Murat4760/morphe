"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

import "./keycap.css";
import "./keycap-support.css";

export interface KeycapButtonProps {
  label: string;
  legend: ReactNode;
  sub?: ReactNode;
  shortcut?: string;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

const MIN_MS = 90;

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

export default function KeycapButton({
  label,
  legend,
  sub,
  shortcut,
  pressed = false,
  expanded,
  controls,
  disabled = false,
  className,
  style,
  onClick,
}: KeycapButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const keyAtRef = useRef(0);
  const keyHeldRef = useRef<string | null>(null);
  const upTimerRef = useRef<number | undefined>(undefined);
  const [down, setDown] = useState(false);

  const beginDown = useCallback(() => {
    window.clearTimeout(upTimerRef.current);
    keyAtRef.current = performance.now();
    setDown(true);
  }, []);

  const endDown = useCallback(() => {
    const held = performance.now() - keyAtRef.current;
    window.clearTimeout(upTimerRef.current);
    upTimerRef.current = window.setTimeout(() => setDown(false), Math.max(0, MIN_MS - held));
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(upTimerRef.current);
  }, []);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button || !shortcut || shortcut.length !== 1) return undefined;
    const scope = (button.closest("[data-keycap-scope]") ?? button) as HTMLElement;
    const wanted = shortcut.toLowerCase();

    const onScopeKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return;
      if (event.key.toLowerCase() !== wanted || button.disabled) return;
      event.preventDefault();
      if (event.repeat) return;
      keyHeldRef.current = wanted;
      beginDown();
      button.click();
    };

    const onScopeKeyUp = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== wanted || keyHeldRef.current !== wanted) return;
      keyHeldRef.current = null;
      endDown();
    };

    scope.addEventListener("keydown", onScopeKeyDown);
    scope.addEventListener("keyup", onScopeKeyUp);
    return () => {
      scope.removeEventListener("keydown", onScopeKeyDown);
      scope.removeEventListener("keyup", onScopeKeyUp);
    };
  }, [beginDown, endDown, shortcut]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || disabled) return;
    beginDown();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
  };

  const handlePointerEnd = () => {
    if (!keyHeldRef.current) endDown();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === "Enter" || event.key === " ") && !event.repeat) beginDown();
  };

  const handleKeyUp = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") endDown();
  };

  const handleBlur = () => {
    keyHeldRef.current = null;
    endDown();
  };

  return (
    <button
      ref={buttonRef}
      className={["keycap", (down || pressed) && !disabled ? "is-down" : "", className ?? ""].filter(Boolean).join(" ")}
      type="button"
      aria-label={label}
      aria-keyshortcuts={shortcut && shortcut.length === 1 ? shortcut.toUpperCase() : undefined}
      aria-expanded={expanded}
      aria-controls={controls}
      disabled={disabled}
      style={style}
      onClick={onClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={handleBlur}
    >
      <span className="keycap-well" aria-hidden="true">
        <span className="keycap-body">
          <span className="keycap-top">
            <span className="leg">{legend}</span>
            {sub ? <span className="sub">{sub}</span> : null}
          </span>
        </span>
      </span>
    </button>
  );
}
