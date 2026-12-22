"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import "./comfort-controls.css";

export type ComfortTextSize = "standard" | "large" | "largest";

type ComfortPreferences = {
  textSize: ComfortTextSize;
  calm: boolean;
};

type ComfortControlsProps = {
  children?: ReactNode;
  storageKey?: string;
  title?: string;
  defaultTextSize?: ComfortTextSize;
  defaultCalm?: boolean;
  className?: string;
};

const sizes: Array<{ id: ComfortTextSize; label: string; name: string }> = [
  { id: "standard", label: "A", name: "Standard text size" },
  { id: "large", label: "A+", name: "Large text size" },
  { id: "largest", label: "A++", name: "Largest text size" },
];

function validSize(value: unknown): ComfortTextSize | null {
  return value === "standard" || value === "large" || value === "largest" ? value : null;
}

export default function ComfortControls({
  children,
  storageKey = "comfort-controls",
  title = "Comfort",
  defaultTextSize = "standard",
  defaultCalm = false,
  className = "",
}: ComfortControlsProps) {
  const id = useId();
  const rootRef = useRef<HTMLElement>(null);
  const [hydrated, setHydrated] = useState(false);
  const [preferences, setPreferences] = useState<ComfortPreferences>({
    textSize: defaultTextSize,
    calm: defaultCalm,
  });

  useEffect(() => {
    let stored: Partial<ComfortPreferences> | null = null;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { textSize?: unknown; calm?: unknown };
        stored = {
          textSize: validSize(parsed.textSize) ?? undefined,
          calm: typeof parsed.calm === "boolean" ? parsed.calm : undefined,
        };
      }
    } catch (error) {
      void error;
      stored = null;
    }

    const reduce =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !rootRef.current?.closest("[data-preview-item]");
    setPreferences({
      textSize: validSize(stored?.textSize) ?? defaultTextSize,
      calm: typeof stored?.calm === "boolean" ? stored.calm : reduce || defaultCalm,
    });
    setHydrated(true);
  }, [defaultCalm, defaultTextSize, storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch (error) {
      void error;
    }
  }, [hydrated, preferences, storageKey]);

  const setTextSize = (textSize: ComfortTextSize) => {
    setPreferences((current) => ({ ...current, textSize }));
  };

  const setCalm = () => {
    setPreferences((current) => ({ ...current, calm: !current.calm }));
  };

  return (
    <section
      ref={rootRef}
      className={`comfort-controls ${className}`.trim()}
      aria-label={title}
      data-comfort-text={preferences.textSize}
      data-comfort-motion={preferences.calm ? "calm" : "standard"}
    >
      <div className="comfort-controls__panel">
        <div className="comfort-controls__size-wrap">
          <span className="comfort-controls__label" id={`${id}-size-label`}>
            Text size
          </span>
          <div className="comfort-controls__sizes" role="group" aria-labelledby={`${id}-size-label`}>
            {sizes.map((size) => (
              <button
                key={size.id}
                type="button"
                className="comfort-controls__size"
                aria-label={size.name}
                aria-pressed={preferences.textSize === size.id}
                onClick={() => setTextSize(size.id)}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="comfort-controls__switch"
          role="switch"
          aria-checked={preferences.calm}
          onClick={setCalm}
        >
          <span className="comfort-controls__track" aria-hidden="true">
            <span className="comfort-controls__thumb" />
          </span>
          <span className="comfort-controls__switch-text">Calm</span>
        </button>
      </div>

      <div className="comfort-controls__content" data-hydrated={hydrated || undefined}>
        {children}
      </div>
    </section>
  );
}
