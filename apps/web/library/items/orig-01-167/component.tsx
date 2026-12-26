"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import "./lost-item-report.css";

type Step = "what" | "when" | "where" | "review";

type Choice = {
  id: string;
  label: string;
  phrase: string;
};

type AreaChoice = Choice & {
  detail: string;
};

export type LostItemReportProps = {
  kinds?: Choice[];
  times?: Choice[];
  areas?: AreaChoice[];
  autoDemo?: boolean;
  className?: string;
};

const defaultKinds: Choice[] = [
  { id: "glasses", label: "Glasses", phrase: "my glasses" },
  { id: "keys", label: "Keys", phrase: "my keys" },
  { id: "bag", label: "Bag", phrase: "a small bag" },
];

const defaultTimes: Choice[] = [
  { id: "lunch", label: "Lunch today", phrase: "at lunch today" },
  { id: "dinner", label: "Dinner today", phrase: "at dinner today" },
  { id: "yesterday", label: "Yesterday", phrase: "yesterday" },
  { id: "unsure", label: "Not sure", phrase: "during my visit" },
];

const defaultAreas: AreaChoice[] = [
  { id: "window", label: "Window", detail: "front seats", phrase: "near the window" },
  { id: "main", label: "Main room", detail: "centre tables", phrase: "in the main room" },
  { id: "counter", label: "Counter", detail: "service end", phrase: "near the counter" },
];

const steps: Step[] = ["what", "when", "where", "review"];

function usePreviewAwareMotion(rootRef: RefObject<HTMLElement | null>) {
  const [motionAllowed, setMotionAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setMotionAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return motionAllowed;
}

function choiceById<T extends Choice>(choices: T[], id: string) {
  return choices.find((choice) => choice.id === id) ?? null;
}

function RadioGroup({
  label,
  options,
  value,
  onChoose,
  className = "",
  plan = false,
}: {
  label: string;
  options: AreaChoice[];
  value: string;
  onChoose: (id: string) => void;
  className?: string;
  plan?: boolean;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.id === value));

  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChoose(option.id);
    refs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!options.length) return;
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (selectedIndex + 1) % options.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (selectedIndex - 1 + options.length) % options.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = options.length - 1;
    if (next === null) return;
    event.preventDefault();
    choose(next);
  };

  return (
    <div className={`lir-radio ${className}`.trim()} role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      {options.map((option, index) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selectedIndex === index || (!value && index === 0) ? 0 : -1}
            className={plan ? "lir-plan-area" : "lir-choice"}
            data-selected={selected ? "true" : "false"}
            onClick={() => choose(index)}
          >
            <span className="lir-choice-label">{option.label}</span>
            {plan && <span className="lir-plan-detail">{option.detail}</span>}
          </button>
        );
      })}
    </div>
  );
}

export default function LostItemReport({
  kinds = defaultKinds,
  times = defaultTimes,
  areas = defaultAreas,
  autoDemo = false,
  className = "",
}: LostItemReportProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = usePreviewAwareMotion(rootRef);
  const interruptedRef = useRef(false);
  const baseId = useId().replace(/:/g, "");
  const [step, setStep] = useState<Step>("what");
  const [kind, setKind] = useState("");
  const [when, setWhen] = useState("");
  const [area, setArea] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (!autoDemo || motionAllowed === null) return undefined;
    if (interruptedRef.current) return undefined;
    if (motionAllowed === false) {
      setKind("keys");
      setWhen("dinner");
      setArea("window");
      setStep("review");
      return undefined;
    }

    interruptedRef.current = false;
    const timers = [
      window.setTimeout(() => !interruptedRef.current && setKind("keys"), 250),
      window.setTimeout(() => !interruptedRef.current && setStep("when"), 530),
      window.setTimeout(() => !interruptedRef.current && setWhen("dinner"), 780),
      window.setTimeout(() => !interruptedRef.current && setStep("where"), 1020),
      window.setTimeout(() => !interruptedRef.current && setArea("window"), 1260),
      window.setTimeout(() => !interruptedRef.current && setStep("review"), 1480),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, motionAllowed]);

  const selectedKind = choiceById(kinds, kind);
  const selectedWhen = choiceById(times, when);
  const selectedArea = choiceById(areas, area);
  const stepIndex = steps.indexOf(step);
  const canContinue =
    (step === "what" && Boolean(selectedKind)) ||
    (step === "when" && Boolean(selectedWhen)) ||
    (step === "where" && Boolean(selectedArea));
  const message = selectedKind && selectedWhen && selectedArea
    ? `I lost ${selectedKind.phrase}. Last seen ${selectedWhen.phrase}. Likely place: ${selectedArea.phrase}.`
    : "The report appears here as you answer.";

  const interrupt = () => {
    interruptedRef.current = true;
  };

  const continueStep = () => {
    if (!canContinue) return;
    setCopyState("idle");
    if (step === "what") setStep("when");
    else if (step === "when") setStep("where");
    else if (step === "where") setStep("review");
  };

  const backStep = () => {
    setCopyState("idle");
    if (step === "review") setStep("where");
    else if (step === "where") setStep("when");
    else if (step === "when") setStep("what");
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  const question =
    step === "what"
      ? "What did you lose?"
      : step === "when"
        ? "When did you last have it?"
        : step === "where"
          ? "Where were you sitting?"
          : "Read it back";

  return (
    <section
      ref={rootRef}
      className={`lir-root ${className}`.trim()}
      data-motion={motionAllowed === true ? "on" : "off"}
      aria-labelledby={`${baseId}-title`}
      onPointerDownCapture={interrupt}
      onKeyDownCapture={interrupt}
    >
      <div className="lir-card">
        <header className="lir-head">
          <div className="lir-heading">
            <p className="lir-step" aria-live="polite">Step {stepIndex + 1} of 4</p>
            <h2 className="lir-title" id={`${baseId}-title`}>{question}</h2>
          </div>
          <div className="lir-progress" aria-hidden="true">
            <span style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }} />
          </div>
        </header>

        <div className="lir-body">
          {step === "what" && (
            <div className="lir-panel" key="what">
              <RadioGroup label="Kind of item" options={kinds.map((item) => ({ ...item, detail: "" }))} value={kind} onChoose={setKind} />
            </div>
          )}

          {step === "when" && (
            <div className="lir-panel" key="when">
              <div className="lir-field">
                <label htmlFor={`${baseId}-when`}>Last time you had it</label>
                <select
                  id={`${baseId}-when`}
                  name="lost-item-time"
                  autoComplete="off"
                  value={when}
                  onChange={(event) => {
                    interruptedRef.current = true;
                    setWhen(event.target.value);
                  }}
                >
                  <option value="" disabled>Choose a time</option>
                  {times.map((time) => (
                    <option key={time.id} value={time.id}>{time.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === "where" && (
            <div className="lir-panel lir-plan-wrap" key="where">
              <RadioGroup label="Area of the room" options={areas} value={area} onChoose={setArea} className="lir-plan" plan />
              <span className="lir-door" aria-hidden="true">door</span>
            </div>
          )}

          {step === "review" && (
            <div className="lir-panel" key="review">
              <div className="lir-message-wrap">
                <p className="lir-message-label">Message ready to send</p>
                <p className="lir-message">{message}</p>
                <p className="lir-safe">Nothing is sent from this card.</p>
              </div>
            </div>
          )}
        </div>

        <footer className="lir-actions">
          <button type="button" className="lir-button lir-back" onClick={backStep} disabled={step === "what"}>
            Back
          </button>
          {step === "review" ? (
            <button type="button" className="lir-button lir-next" onClick={copyMessage}>
              {copyState === "copied" ? "Copied" : "Copy message"}
            </button>
          ) : (
            <button type="button" className="lir-button lir-next" onClick={continueStep} disabled={!canContinue}>
              Continue
            </button>
          )}
        </footer>
        <p className="lir-copy-status" role="status" aria-live="polite">
          {copyState === "failed" ? "Copy did not work; select the message instead." : ""}
        </p>
      </div>
    </section>
  );
}
