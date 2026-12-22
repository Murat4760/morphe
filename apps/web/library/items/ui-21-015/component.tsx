/**
 * InputField, text input with a floating label, helper / error / success
 * states, prefix + suffix adornments, character counter, clear button and a
 * password reveal toggle. Also supports `multiline` (textarea).
 *
 * Props: label, value / defaultValue / onChange, type, helper, error,
 * success (boolean or message), prefix, suffix, maxLength (shows 12 / 120),
 * clearable, multiline + rows, placeholder (shown once the label floats),
 * disabled, readOnly, size ("md" | "lg"), theme, plus native input props.
 * CSS vars: --fd-in-radius, --fd-in-accent.
 *
 * Browser support: all evergreen browsers (uses :has() only for the progressive
 * hover ring; everything else works without it).
 * Accessibility: real <label for>, aria-invalid, aria-describedby for helper /
 * error / counter, error text is announced (role="alert"), the password toggle
 * is a <button aria-pressed> with a label, the clear button is keyboard
 * reachable. Reduced motion: label moves without easing.
 */
import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

import "./input-field.css";

type Base = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix" | "onChange" | "value" | "defaultValue">;

export interface InputFieldProps extends Base {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  helper?: ReactNode;
  error?: ReactNode;
  success?: boolean | string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  clearable?: boolean;
  multiline?: boolean;
  rows?: number;
  size?: "md" | "lg";
  theme?: "light" | "dark";
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  {
    label,
    value,
    defaultValue = "",
    onChange,
    type = "text",
    helper,
    error,
    success,
    prefix,
    suffix,
    maxLength,
    clearable,
    multiline,
    rows = 3,
    size = "md",
    theme,
    disabled,
    readOnly,
    placeholder,
    className,
    id,
    onFocus,
    onBlur,
    ...rest
  },
  fwd,
) {
  const uid = useId();
  const fid = id ?? `${uid}-f`;
  const el = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useImperativeHandle(fwd, () => el.current as HTMLInputElement);
  const [inner, setInner] = useState(defaultValue);
  const [focus, setFocus] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [autofilled, setAutofilled] = useState(false);
  const val = value ?? inner;
  const isPw = type === "password";
  const floated = focus || val.length > 0 || !!prefix || autofilled || (!!placeholder && false);
  const state = error ? "error" : success ? "success" : "idle";

  // browsers fill autofill values without firing change on some engines
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (el.current && el.current.value && !val) setAutofilled(true);
    }, 150);
    return () => window.clearTimeout(t);
  }, [val]);

  const set = useCallback(
    (v: string) => {
      if (value === undefined) setInner(v);
      onChange?.(v);
    },
    [onChange, value],
  );

  const hid = `${fid}-help`;
  const eid = `${fid}-err`;
  const cid = `${fid}-cnt`;
  const describedBy = [error ? eid : helper ? hid : null, maxLength ? cid : null].filter(Boolean).join(" ") || undefined;
  const showClear = clearable && val.length > 0 && !disabled && !readOnly;
  const successMsg = typeof success === "string" ? success : null;

  const common = {
    id: fid,
    ref: el,
    value: val,
    disabled,
    readOnly,
    maxLength,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: "fd-in-control",
    placeholder: floated ? placeholder : undefined,
    onChange: (e: { target: { value: string } }) => {
      setAutofilled(false);
      set(e.target.value);
    },
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      setFocus(true);
      onFocus?.(e);
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
      setFocus(false);
      onBlur?.(e);
    },
  };

  return (
    <div className={`fd-in${className ? " " + className : ""}`} data-size={size} data-state={state} data-focus={focus || undefined} data-floated={floated || undefined} data-disabled={disabled || undefined} data-multiline={multiline || undefined} data-fd-theme={theme}>
      <div className="fd-in-box">
        {prefix && <span className="fd-in-fix fd-in-pre">{prefix}</span>}
        <div className="fd-in-main">
          {multiline ? (
            <textarea {...(common as object)} rows={rows} {...(rest as object)} />
          ) : (
            <input {...common} type={isPw && reveal ? "text" : type} {...rest} />
          )}
          <label className="fd-in-label" htmlFor={fid}>{label}</label>
        </div>
        <span className="fd-in-end">
          {showClear && (
            <button type="button" className="fd-in-btn" aria-label={`Clear ${label}`} onClick={() => { set(""); el.current?.focus(); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm3.7 12.3a1 1 0 0 1-1.4 1.4L12 13.4l-2.3 2.3a1 1 0 0 1-1.4-1.4l2.3-2.3-2.3-2.3a1 1 0 0 1 1.4-1.4l2.3 2.3 2.3-2.3a1 1 0 0 1 1.4 1.4L13.4 12z" /></svg>
            </button>
          )}
          {isPw && (
            <button type="button" className="fd-in-btn" aria-label={reveal ? "Hide password" : "Show password"} aria-pressed={reveal} onClick={() => setReveal((r) => !r)}>
              {reveal ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4 9.5 6a14 14 0 0 1-2.6 3.4M6.6 7.7A14 14 0 0 0 2.5 12c1 2 4.5 6 9.5 6 1.5 0 2.8-.4 4-.9M9.9 10a3 3 0 0 0 4.1 4.1" /></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 12C3.5 10 7 6 12 6s8.5 4 9.5 6c-1 2-4.5 6-9.5 6s-8.5-4-9.5-6z" /><circle cx="12" cy="12" r="3" /></svg>
              )}
            </button>
          )}
          {suffix && <span className="fd-in-fix fd-in-suf">{suffix}</span>}
          {state === "success" && (
            <span className="fd-in-state fd-in-ok" aria-hidden="true">
              <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            </span>
          )}
          {state === "error" && (
            <span className="fd-in-state fd-in-bad" aria-hidden="true">
              <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>
            </span>
          )}
        </span>
      </div>

      <div className="fd-in-foot">
        <div className="fd-in-msgwrap" data-open={error || helper || successMsg ? "" : undefined}>
          <div className="fd-in-msgin">
            {error ? (
              <p id={eid} className="fd-in-msg fd-in-err" role="alert">{error}</p>
            ) : successMsg ? (
              <p className="fd-in-msg fd-in-okmsg">{successMsg}</p>
            ) : helper ? (
              <p id={hid} className="fd-in-msg">{helper}</p>
            ) : null}
          </div>
        </div>
        {maxLength !== undefined && (
          <span id={cid} className="fd-in-count" data-near={val.length >= maxLength * 0.9 || undefined} aria-live="off">
            {val.length} / {maxLength}
          </span>
        )}
      </div>
    </div>
  );
});
