"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import "./cookie-choice-sheet.css";

export type CookiePurpose = {
  id: string;
  label: string;
  description: string;
  required?: boolean;
};

export type CookieChoice = {
  version: 1;
  choice: "all" | "rejected" | "custom";
  purposes: Record<string, boolean>;
  at: string;
};

type CookieChoiceSheetProps = {
  title?: string;
  legalText?: string;
  purposes?: CookiePurpose[];
  storageKey?: string;
  defaultOpen?: boolean;
  defaultChoosing?: boolean;
  onChoice?: (choice: CookieChoice) => void;
  className?: string;
  children?: ReactNode;
};

const defaultPurposes: CookiePurpose[] = [
  { id: "necessary", label: "Necessary", description: "Always on", required: true },
  { id: "preferences", label: "Preferences", description: "Choices" },
  { id: "analytics", label: "Analytics", description: "Count visits" },
];

function purposeValues(purposes: CookiePurpose[], source?: Record<string, boolean>, fill?: boolean) {
  return Object.fromEntries(
    purposes.map((purpose) => [
      purpose.id,
      purpose.required ? true : fill !== undefined ? fill : Boolean(source?.[purpose.id]),
    ]),
  );
}

function readStored(storageKey: string, purposes: CookiePurpose[]): CookieChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieChoice> | null;
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.choice !== "all" && parsed.choice !== "rejected" && parsed.choice !== "custom") return null;
    return {
      version: 1,
      choice: parsed.choice,
      purposes: purposeValues(purposes, parsed.purposes),
      at: typeof parsed.at === "string" ? parsed.at : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function choiceSummary(choice: CookieChoice, purposes: CookiePurpose[]) {
  if (choice.choice === "all") return "All optional cookies accepted";
  if (choice.choice === "rejected") return "Optional cookies rejected";
  const optional = purposes.filter((purpose) => !purpose.required);
  const enabled = optional.filter((purpose) => choice.purposes[purpose.id]).length;
  return `Custom choices saved: ${enabled} of ${optional.length} optional on`;
}

export default function CookieChoiceSheet({
  title = "Cookie choices",
  legalText = "Necessary cookies run the site. Optional cookies remember choices and count visits.",
  purposes = defaultPurposes,
  storageKey = "morphe-cookie-choice",
  defaultOpen = true,
  defaultChoosing = false,
  onChoice,
  className = "",
  children,
}: CookieChoiceSheetProps) {
  const reactId = useId().replace(/:/g, "");
  const titleId = `${reactId}-title`;
  const purposesId = `${reactId}-purposes`;
  const manageRef = useRef<HTMLButtonElement>(null);
  const focusManage = useRef(false);
  const purposesRef = useRef(purposes);
  purposesRef.current = purposes;

  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [choosing, setChoosing] = useState(defaultChoosing);
  const [switches, setSwitches] = useState<Record<string, boolean>>(() => purposeValues(purposes));
  const [choice, setChoice] = useState<CookieChoice | null>(null);

  useEffect(() => {
    const stored = readStored(storageKey, purposesRef.current);
    if (stored) {
      setChoice(stored);
      setSwitches(stored.purposes);
      setChoosing(false);
      setOpen(false);
    } else {
      setChoosing(defaultChoosing);
      setOpen(defaultOpen);
    }
    setReady(true);
  }, [storageKey, defaultOpen, defaultChoosing]);

  useEffect(() => {
    if (!open && focusManage.current) {
      manageRef.current?.focus();
      focusManage.current = false;
    }
  }, [open]);

  const persist = (kind: CookieChoice["choice"]) => {
    const values = kind === "all"
      ? purposeValues(purposes, undefined, true)
      : kind === "rejected"
        ? purposeValues(purposes, undefined, false)
        : purposeValues(purposes, switches);
    const next: CookieChoice = {
      version: 1,
      choice: kind,
      purposes: values,
      at: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The in-memory choice still applies when storage is unavailable.
    }
    setChoice(next);
    setSwitches(values);
    setChoosing(false);
    focusManage.current = true;
    setOpen(false);
    onChoice?.(next);
  };

  const togglePurpose = (purpose: CookiePurpose) => {
    if (purpose.required) return;
    setSwitches((current) => ({ ...current, [purpose.id]: !current[purpose.id] }));
  };

  return (
    <section className={`ccs ${className}`.trim()} aria-label="Cookie preferences">
      <div className="ccs-space">
        <div className="ccs-underlay">{children}</div>
        {ready && open && (
          <div className="ccs-sheet" role="region" aria-labelledby={titleId}>
            <div className="ccs-head">
              <h2 id={titleId}>{title}</h2>
              <div className="ccs-tools">
                {choosing && (
                  <button type="button" className="ccs-link" onClick={() => persist("custom")}>
                    Save choices
                  </button>
                )}
                <button
                  type="button"
                  className="ccs-link"
                  aria-expanded={choosing}
                  aria-controls={purposesId}
                  onClick={() => setChoosing((value) => !value)}
                >
                  {choosing ? "Hide choices" : "Choose"}
                </button>
              </div>
            </div>
            <p className="ccs-copy">{legalText}</p>
            {choosing && (
              <div className="ccs-purposes" id={purposesId} role="group" aria-label="Cookie purposes">
                {purposes.map((purpose) => {
                  const on = Boolean(switches[purpose.id]);
                  return (
                    <button
                      key={purpose.id}
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={`${purpose.label}: ${purpose.description}`}
                      disabled={purpose.required}
                      className="ccs-purpose"
                      data-on={on}
                      onClick={() => togglePurpose(purpose)}
                    >
                      <span className="ccs-purpose-text">
                        <span className="ccs-purpose-label">{purpose.label}</span>
                        <span className="ccs-purpose-description">
                          {purpose.required ? "Always on" : purpose.description}
                        </span>
                      </span>
                      <span className="ccs-switch" aria-hidden="true">
                        <span />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="ccs-actions">
              <button type="button" className="ccs-action" onClick={() => persist("all")}>
                Accept all
              </button>
              <button type="button" className="ccs-action" onClick={() => persist("rejected")}>
                Reject all
              </button>
            </div>
          </div>
        )}
        {ready && !open && (
          <div className="ccs-collapsed">
            <p className="ccs-status" role="status">
              {choice ? choiceSummary(choice, purposes) : "No cookie choice saved"}
            </p>
            <button
              ref={manageRef}
              type="button"
              className="ccs-reopen"
              onClick={() => {
                setChoosing(false);
                setOpen(true);
              }}
            >
              Cookie choices
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
