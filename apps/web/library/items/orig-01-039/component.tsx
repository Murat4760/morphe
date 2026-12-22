"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import "./code-entry-boxes.css";

type CodeEntryBoxesProps = {
  title?: string;
  autoDemo?: boolean;
  demoCode?: string;
  className?: string;
};

const length = 6;
const emptyDigits = () => Array.from({ length }, () => "");

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setEnabled(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return enabled;
}

export default function CodeEntryBoxes({
  title = "Confirmation code",
  autoDemo = false,
  demoCode = "482915",
  className = "",
}: CodeEntryBoxesProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const boxesRef = useRef<HTMLDivElement>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const shakeRef = useRef<Animation | null>(null);
  const interruptedRef = useRef(false);
  const motionEnabled = usePreviewAwareMotion(rootRef);
  const baseId = useId().replace(/:/g, "");
  const [digits, setDigits] = useState<string[]>(emptyDigits);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const clearResult = useCallback(() => {
    setError("");
    setSuccess("");
  }, []);

  const focusInput = useCallback((index: number) => {
    inputRefs.current[Math.max(0, Math.min(length - 1, index))]?.focus();
  }, []);

  const fillDigits = useCallback((text: string, startIndex = 0) => {
    const clean = text.replace(/\D/g, "").slice(0, length);
    if (!clean) return 0;
    setDigits((current) => {
      const next = [...current];
      for (let index = 0; index < clean.length && startIndex + index < length; index += 1) {
        next[startIndex + index] = clean[index];
      }
      return next;
    });
    clearResult();
    return clean.length;
  }, [clearResult]);

  const shake = useCallback(() => {
    const element = boxesRef.current;
    if (!element || motionEnabled !== true) return;
    shakeRef.current?.cancel();
    shakeRef.current = element.animate(
      [
        { transform: "translateX(0px)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(4px)" },
        { transform: "translateX(-2px)" },
        { transform: "translateX(0px)" },
      ],
      { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  }, [motionEnabled]);

  useEffect(() => () => shakeRef.current?.cancel(), []);

  useEffect(() => {
    if (!autoDemo || motionEnabled !== true) return undefined;
    interruptedRef.current = false;
    const clean = demoCode.replace(/\D/g, "").slice(0, length);
    if (clean.length !== length) return undefined;
    const timers = clean.split("").map((digit, index) =>
      window.setTimeout(() => {
        if (interruptedRef.current) return;
        setDigits((current) => {
          const next = [...current];
          next[index] = digit;
          return next;
        });
      }, 260 + index * 105),
    );
    timers.push(
      window.setTimeout(() => {
        if (!interruptedRef.current) formRef.current?.requestSubmit();
      }, 260 + length * 105 + 170),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, demoCode, motionEnabled]);

  const interruptAuto = useCallback(() => {
    interruptedRef.current = true;
  }, []);

  const onChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (clean.length > 1) {
      const used = fillDigits(clean, index);
      window.requestAnimationFrame(() => focusInput(Math.min(length - 1, index + used)));
      return;
    }
    const digit = clean.slice(-1);
    setDigits((current) => {
      const next = [...current];
      next[index] = digit;
      return next;
    });
    clearResult();
    if (digit && index < length - 1) focusInput(index + 1);
  };

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      if (digits[index]) {
        setDigits((current) => {
          const next = [...current];
          next[index] = "";
          return next;
        });
      } else if (index > 0) {
        setDigits((current) => {
          const next = [...current];
          next[index - 1] = "";
          return next;
        });
        focusInput(index - 1);
      }
      clearResult();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusInput(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusInput(index + 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusInput(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusInput(length - 1);
    }
  };

  const onPaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    const count = text.replace(/\D/g, "").length;
    if (!count) return;
    event.preventDefault();
    const used = fillDigits(text, index);
    const nextIndex = Math.min(length - 1, index + used);
    window.requestAnimationFrame(() => focusInput(nextIndex));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = digits.join("");
    if (!/^\d{6}$/.test(code)) {
      const missing = digits.findIndex((digit) => !digit);
      setSuccess("");
      setError("Enter all six digits.");
      shake();
      if (missing >= 0) focusInput(missing);
      return;
    }
    setError("");
    setSuccess("Code accepted for this demo. Nothing was sent.");
  };

  const clear = () => {
    setDigits(emptyDigits());
    clearResult();
    focusInput(0);
  };

  const describedBy = error ? `${baseId}-error` : success ? `${baseId}-success` : `${baseId}-hint`;

  return (
    <section
      ref={rootRef}
      className={`ceb-root ${className}`.trim()}
      data-motion={motionEnabled === true ? "on" : "off"}
      aria-labelledby={`${baseId}-title`}
      onPointerDown={interruptAuto}
      onKeyDown={interruptAuto}
    >
      <div className="ceb-card">
        <div className="ceb-head">
          <p className="ceb-kicker">Pickup booking</p>
          <h2 className="ceb-title" id={`${baseId}-title`}>{title}</h2>
        </div>

        <form ref={formRef} className="ceb-form" noValidate onSubmit={submit}>
          <fieldset className="ceb-fieldset" aria-describedby={describedBy}>
            <legend className="ceb-legend">Six digit code</legend>
            <div ref={boxesRef} className="ceb-boxes" data-invalid={error ? "true" : "false"}>
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputRefs.current[index] = element;
                  }}
                  className="ceb-input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={index === 0 ? length : 1}
                  name={`code-digit-${index + 1}`}
                  aria-label={`Digit ${index + 1} of 6`}
                  aria-invalid={error ? "true" : undefined}
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  spellCheck={false}
                  value={digit}
                  onChange={(event) => onChange(index, event.target.value)}
                  onKeyDown={(event) => onKeyDown(index, event)}
                  onPaste={(event) => onPaste(index, event)}
                />
              ))}
            </div>
            {error ? (
              <p className="ceb-message ceb-error" id={`${baseId}-error`} role="alert">
                {error}
              </p>
            ) : success ? (
              <p className="ceb-message ceb-success" id={`${baseId}-success`} role="status">
                {success}
              </p>
            ) : (
              <p className="ceb-message" id={`${baseId}-hint`}>
                Use any six digits. Nothing is sent.
              </p>
            )}
          </fieldset>

          <div className="ceb-actions">
            <button type="submit" className="ceb-button ceb-check">
              Check code
            </button>
            <button type="button" className="ceb-button ceb-clear" onClick={clear}>
              Clear
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
