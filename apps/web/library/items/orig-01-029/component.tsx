"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import "./autosave-restore.css";

export type AutosaveField = {
  name: string;
  label: string;
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
  multiline?: boolean;
  autoComplete?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  placeholder?: string;
  spellCheck?: boolean;
};

export type AutosaveDraft = {
  values: Record<string, string>;
  savedAt: number;
};

const EMPTY_INITIAL_VALUES: Record<string, string> = {};

type AutosaveRestoreProps = {
  storageKey: string;
  fields: AutosaveField[];
  initialValues?: Record<string, string>;
  title?: string;
  demoDraft?: AutosaveDraft | null;
  autoDemo?: boolean;
  className?: string;
};

function readDraft(value: unknown): AutosaveDraft | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<AutosaveDraft>;
  if (!candidate.values || typeof candidate.values !== "object" || typeof candidate.savedAt !== "number") return null;
  const values: Record<string, string> = {};
  for (const [key, entry] of Object.entries(candidate.values)) {
    if (typeof entry === "string") values[key] = entry;
  }
  return { values, savedAt: candidate.savedAt };
}

function ageText(elapsedMs: number) {
  const seconds = Math.max(0, Math.floor(elapsedMs / 1000));
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}\u00a0s\u00a0ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes === 1) return "1\u00a0min\u00a0ago";
  if (minutes < 60) return `${minutes}\u00a0min\u00a0ago`;
  const hours = Math.floor(minutes / 60);
  return hours === 1 ? "1\u00a0hr\u00a0ago" : `${hours}\u00a0hr\u00a0ago`;
}

export default function AutosaveRestore({
  storageKey,
  fields,
  initialValues = EMPTY_INITIAL_VALUES,
  title = "Booking details",
  demoDraft = null,
  autoDemo = false,
  className = "",
}: AutosaveRestoreProps) {
  const idBase = useId().replace(/[^a-zA-Z0-9]/g, "");
  const blankValues = useMemo(() => {
    const values: Record<string, string> = {};
    for (const field of fields) values[field.name] = initialValues[field.name] ?? "";
    return values;
  }, [fields, initialValues]);

  const [values, setValues] = useState<Record<string, string>>(() => blankValues);
  const [storedDraft, setStoredDraft] = useState<AutosaveDraft | null>(null);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "cleared" | "error">("idle");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const valuesRef = useRef(values);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  useEffect(() => {
    let draft = readDraft(demoDraft);
    if (draft) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(draft));
      } catch {
        setSaveState("error");
      }
    } else {
      try {
        const stored = window.localStorage.getItem(storageKey);
        draft = stored ? readDraft(JSON.parse(stored)) : null;
      } catch {
        draft = null;
      }
    }
    if (!draft) return;
    setStoredDraft(draft);
    setBannerOpen(true);
  }, [demoDraft, storageKey]);

  const clearPendingSave = useCallback(() => {
    if (saveTimerRef.current === null) return;
    window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = null;
  }, []);

  useEffect(() => clearPendingSave, [clearPendingSave]);

  const scheduleSave = useCallback(
    (nextValues: Record<string, string>) => {
      clearPendingSave();
      setSaveState("saving");
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        const draft = { values: nextValues, savedAt: Date.now() };
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(draft));
          setSavedAt(draft.savedAt);
          setSaveState("saved");
        } catch {
          setSaveState("error");
        }
      }, 420);
    },
    [clearPendingSave, storageKey],
  );

  useEffect(() => {
    if (saveState !== "saved" || savedAt === null) return undefined;
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [saveState, savedAt]);

  const restoreDraft = useCallback(() => {
    if (!storedDraft) return;
    clearPendingSave();
    const nextValues = { ...blankValues, ...storedDraft.values };
    valuesRef.current = nextValues;
    setValues(nextValues);
    setSavedAt(storedDraft.savedAt);
    setSaveState("saved");
    setBannerOpen(false);
  }, [blankValues, clearPendingSave, storedDraft]);

  useEffect(() => {
    if (!autoDemo || !storedDraft || !bannerOpen) return undefined;
    const timer = window.setTimeout(restoreDraft, 700);
    return () => window.clearTimeout(timer);
  }, [autoDemo, bannerOpen, restoreDraft, storedDraft]);

  const startAgain = () => {
    clearPendingSave();
    valuesRef.current = blankValues;
    setValues(blankValues);
    setStoredDraft(null);
    setBannerOpen(false);
    setSavedAt(null);
    setSaveState("cleared");
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      setSaveState("error");
    }
  };

  const updateValue = (name: string, value: string) => {
    const nextValues = { ...valuesRef.current, [name]: value };
    valuesRef.current = nextValues;
    setValues(nextValues);
    scheduleSave(nextValues);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const statusText =
    saveState === "saving"
      ? "Saving…"
      : saveState === "saved" && savedAt !== null
        ? `Saved on this device ${ageText(now - savedAt)}`
        : saveState === "cleared"
          ? "Draft cleared"
          : saveState === "error"
            ? "Storage is unavailable"
            : "Edits stay on this device";

  return (
    <section className={`mo-autosave ${className}`} aria-label="Autosaving booking form">
      <div className="mo-autosave-inner">
        <div className="mo-autosave-head">
          <div className="mo-autosave-heading">
            <p className="mo-autosave-kicker">Booking draft</p>
            <h2 className="mo-autosave-title">{title}</h2>
          </div>
          <p className="mo-autosave-status" role="status" aria-live="polite">
            <span className="mo-autosave-status-dot" aria-hidden="true" />
            <span>{statusText}</span>
          </p>
        </div>

        <form className="mo-autosave-form" onSubmit={onSubmit}>
          {fields.map((field) => {
            const id = `${idBase}-${field.name}`;
            return (
              <div
                className={`mo-autosave-field ${field.multiline ? "mo-autosave-field-wide mo-autosave-note-field" : ""}`}
                key={field.name}
              >
                <label className="mo-autosave-label" htmlFor={id}>
                  {field.label}
                </label>
                {field.multiline ? (
                  <textarea
                    id={id}
                    className="mo-autosave-input mo-autosave-textarea"
                    name={field.name}
                    autoComplete={field.autoComplete ?? "off"}
                    placeholder={field.placeholder}
                    spellCheck={field.spellCheck ?? true}
                    value={values[field.name] ?? ""}
                    onChange={(event) => updateValue(field.name, event.target.value)}
                  />
                ) : (
                  <input
                    id={id}
                    className="mo-autosave-input"
                    name={field.name}
                    type={field.type ?? "text"}
                    autoComplete={field.autoComplete ?? "off"}
                    inputMode={field.inputMode}
                    placeholder={field.placeholder}
                    spellCheck={field.spellCheck ?? false}
                    value={values[field.name] ?? ""}
                    onChange={(event) => updateValue(field.name, event.target.value)}
                  />
                )}
              </div>
            );
          })}
        </form>

        <p className="mo-autosave-foot">Draft only. Nothing is sent.</p>
      </div>

      {bannerOpen && storedDraft && (
        <div className="mo-autosave-banner" role="group" aria-label="Stored draft">
          <p className="mo-autosave-banner-kicker">Draft found</p>
          <p className="mo-autosave-banner-copy">Restore the details saved on this device?</p>
          <div className="mo-autosave-actions">
            <button type="button" className="mo-autosave-button mo-autosave-button-strong" onClick={restoreDraft}>
              Restore
            </button>
            <button type="button" className="mo-autosave-button" onClick={startAgain}>
              Start again
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
