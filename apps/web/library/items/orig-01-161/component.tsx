"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

import "./review-starter-prompts.css";

export type ReviewStarterPrompt = {
  id: string;
  label: string;
  sentence: string;
};

type ReviewStarterPromptsProps = {
  prompts: ReviewStarterPrompt[];
  initialDraft?: string;
  autoDemo?: boolean;
  onCopy?: (draft: string) => void;
  className?: string;
};

type Flight = {
  key: number;
  label: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
};

type CopyState = "copy" | "copying" | "copied" | "select";

function useMotionPermission(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

function withSentence(draft: string, sentence: string) {
  const start = draft.trimEnd();
  return start ? `${start}\n${sentence}` : sentence;
}

function hasSentenceLine(draft: string, sentence: string) {
  const target = sentence.trim();
  return draft.split("\n").some((line) => line.trim() === target);
}

function withoutSentence(draft: string, sentence: string) {
  const target = sentence.trim();
  return draft
    .split("\n")
    .filter((line) => line.trim() !== target)
    .join("\n");
}

export default function ReviewStarterPrompts({
  prompts,
  initialDraft = "",
  autoDemo = false,
  onCopy,
  className = "",
}: ReviewStarterPromptsProps) {
  const reactId = useId().replace(/:/g, "");
  const draftId = `${reactId}-draft`;
  const rootRef = useRef<HTMLElement>(null);
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef(new Map<string, HTMLButtonElement>());
  const timersRef = useRef<number[]>([]);
  const flightKey = useRef(0);
  const motionAllowed = useMotionPermission(rootRef);
  const [draft, setDraft] = useState(initialDraft);
  const draftValueRef = useRef(draft);
  draftValueRef.current = draft;
  const [flight, setFlight] = useState<Flight | null>(null);
  const [notice, setNotice] = useState("Finish the sentences in your own words. Nothing is sent.");
  const [copyState, setCopyState] = useState<CopyState>("copy");

  const stopAuto = useCallback(() => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  }, []);

  const togglePrompt = useCallback(
    (prompt: ReviewStarterPrompt, addOnly = false) => {
      if (hasSentenceLine(draftValueRef.current, prompt.sentence)) {
        if (addOnly) return;
        const next = withoutSentence(draftValueRef.current, prompt.sentence);
        draftValueRef.current = next;
        setDraft(next);
        setCopyState("copy");
        setNotice(`${prompt.label} removed from the draft.`);
        return;
      }

      const root = rootRef.current;
      const chip = chipRefs.current.get(prompt.id);
      const target = targetRef.current;
      if (motionAllowed && root && chip && target) {
        const rootBox = root.getBoundingClientRect();
        const chipBox = chip.getBoundingClientRect();
        const targetBox = target.getBoundingClientRect();
        const x = chipBox.left - rootBox.left + chipBox.width / 2;
        const y = chipBox.top - rootBox.top + chipBox.height / 2;
        const endX = targetBox.left - rootBox.left + targetBox.width * 0.82;
        const endY = targetBox.top - rootBox.top + targetBox.height * 0.42;
        flightKey.current += 1;
        setFlight({
          key: flightKey.current,
          label: prompt.label,
          x,
          y,
          dx: endX - x,
          dy: endY - y,
        });
      }

      const next = withSentence(draftValueRef.current, prompt.sentence);
      draftValueRef.current = next;
      setDraft(next);
      setCopyState("copy");
      setNotice(`${prompt.label} added. Finish it in your own words.`);
    },
    [motionAllowed],
  );

  const togglePromptRef = useRef(togglePrompt);
  useEffect(() => {
    togglePromptRef.current = togglePrompt;
  }, [togglePrompt]);

  useEffect(() => {
    if (!autoDemo || motionAllowed !== true || prompts.length === 0) return undefined;
    const timers = prompts.slice(0, 2).map((prompt, index) =>
      window.setTimeout(() => togglePromptRef.current(prompt, true), 430 + index * 650),
    );
    timersRef.current = timers;
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
      if (timersRef.current === timers) timersRef.current = [];
    };
  }, [autoDemo, motionAllowed, prompts]);

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, []);

  const copyDraft = async () => {
    const text = draft.trim();
    if (!text) {
      setNotice("Write or add a sentence before copying.");
      return;
    }
    setCopyState("copying");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
      setNotice("Copied. Paste it into the review site you choose.");
      onCopy?.(text);
    } catch {
      draftRef.current?.focus();
      draftRef.current?.select();
      setCopyState("select");
      setNotice("Copy did not run. The draft is selected; copy it yourself.");
    }
  };

  const copyLabel = copyState === "copying" ? "Copying…" : copyState === "copied" ? "Copied" : copyState === "select" ? "Select text" : "Copy";

  return (
    <section
      ref={rootRef}
      className={`rsp ${className}`.trim()}
      data-motion={motionAllowed === false ? "still" : "move"}
      aria-label="Review starter prompts"
      onKeyDownCapture={stopAuto}
      onPointerDownCapture={stopAuto}
    >
      <div className="rsp-card">
        <div className="rsp-head">
          <div className="rsp-heading">
            <label className="rsp-heading-label" htmlFor={draftId}>Review draft</label>
            <p>Starter prompts add open sentences. Nothing is sent.</p>
          </div>
          <button type="button" className="rsp-copy" onClick={copyDraft} disabled={copyState === "copying"}>
            {copyLabel}
          </button>
        </div>

        <div className="rsp-chips" role="group" aria-label="Review starter prompts">
          {prompts.map((prompt) => {
            const used = hasSentenceLine(draft, prompt.sentence);
            return (
              <button
                type="button"
                className="rsp-chip"
                data-used={used ? "true" : "false"}
                aria-pressed={used}
                ref={(element) => {
                  if (element) chipRefs.current.set(prompt.id, element);
                  else chipRefs.current.delete(prompt.id);
                }}
                key={prompt.id}
                onClick={() => togglePrompt(prompt)}
              >
                {prompt.label}
              </button>
            );
          })}
        </div>

        <div className="rsp-field" ref={targetRef}>
          <textarea
            id={draftId}
            ref={draftRef}
            autoComplete="off"
            maxLength={420}
            name="review-draft"
            onChange={(event) => {
              draftValueRef.current = event.target.value;
              setDraft(event.target.value);
              setCopyState("copy");
            }}
            placeholder="Write what happened…"
            rows={3}
            spellCheck
            value={draft}
          />
        </div>

        <p className="rsp-status" role="status">
          {notice}
        </p>

        {flight && (
          <span
            className="rsp-flight"
            key={flight.key}
            style={
              {
                left: `${flight.x}px`,
                top: `${flight.y}px`,
                "--rsp-dx": `${flight.dx}px`,
                "--rsp-dy": `${flight.dy}px`,
              } as CSSProperties
            }
            onAnimationEnd={() => setFlight(null)}
          >
            {flight.label}
          </span>
        )}
      </div>
    </section>
  );
}
