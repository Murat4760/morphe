"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";

import "./can-i-bring-it.css";

export type BringRule = {
  id: string;
  label: string;
  aliases?: string[];
  decision: "yes" | "no" | "ask";
  reason: string;
};

type BringAnswer =
  | { kind: "rule"; rule: BringRule }
  | { kind: "unknown"; query: string };

type CanIBringItProps = {
  rules: BringRule[];
  phone: string;
  commonIds?: string[];
  initialTermId?: string;
  autoSelectTermId?: string;
  autoSelectDelayMs?: number;
  label?: string;
  className?: string;
};

const tidy = (value: string) =>
  value.trim().toLocaleLowerCase("en-GB").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function usePreviewAwareReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function matches(rule: BringRule, needle: string) {
  return [rule.label, ...(rule.aliases ?? [])].some((term) => tidy(term).includes(needle));
}

function decisionText(answer: BringAnswer) {
  if (answer.kind === "unknown") return "Phone";
  return { yes: "Yes", no: "No", ask: "Ask first" }[answer.rule.decision];
}

function answerKey(answer: BringAnswer | null) {
  if (!answer) return "empty";
  return answer.kind === "unknown" ? `unknown-${answer.query}` : answer.rule.id;
}

export default function CanIBringIt({
  rules,
  phone,
  commonIds,
  initialTermId,
  autoSelectTermId,
  autoSelectDelayMs = 900,
  label = "What do you want to bring?",
  className = "",
}: CanIBringItProps) {
  const id = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const reduced = usePreviewAwareReducedMotion(rootRef);
  const initialRule = rules.find((rule) => rule.id === initialTermId) ?? null;
  const [query, setQuery] = useState(initialRule?.label ?? "");
  const [answer, setAnswer] = useState<BringAnswer | null>(initialRule ? { kind: "rule", rule: initialRule } : null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const filtered = useMemo(() => {
    const needle = tidy(query);
    if (!needle) return rules;
    return rules.filter((rule) => matches(rule, needle));
  }, [query, rules]);

  const common = useMemo(() => {
    const wanted = commonIds?.length ? commonIds : rules.slice(0, 3).map((rule) => rule.id);
    return wanted.map((ruleId) => rules.find((rule) => rule.id === ruleId)).filter((rule): rule is BringRule => Boolean(rule));
  }, [commonIds, rules]);

  useEffect(() => {
    if (active >= filtered.length) setActive(filtered.length - 1);
  }, [active, filtered.length]);

  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (rule: BringRule) => {
    setQuery(rule.label);
    setAnswer({ kind: "rule", rule });
    setOpen(false);
    setActive(-1);
  };

  const check = () => {
    const needle = tidy(query);
    const exact = rules.find((rule) => [rule.label, ...(rule.aliases ?? [])].some((term) => tidy(term) === needle));
    const only = filtered.length === 1 ? filtered[0] : undefined;
    if (exact || only) choose(exact ?? only!);
    else {
      setAnswer({ kind: "unknown", query: query.trim() });
      setOpen(false);
      setActive(-1);
    }
  };

  useEffect(() => {
    if (!autoSelectTermId || reduced !== false) return undefined;
    const rule = rules.find((entry) => entry.id === autoSelectTermId);
    if (!rule) return undefined;
    const timer = window.setTimeout(() => choose(rule), autoSelectDelayMs);
    return () => window.clearTimeout(timer);
  }, [autoSelectDelayMs, autoSelectTermId, reduced, rules]);

  const move = (step: number) => {
    if (!filtered.length) return;
    setOpen(true);
    setActive((current) => (current < 0 ? (step > 0 ? 0 : filtered.length - 1) : (current + step + filtered.length) % filtered.length));
  };

  const activeRule = active >= 0 ? filtered[active] : undefined;

  return (
    <div
      ref={rootRef}
      className={`can-i-bring-it ${className}`.trim()}
      data-motion={reduced === true ? "reduced" : "full"}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <div className="can-i-bring-it__topline">
        <label htmlFor={`${id}-input`}>{label}</label>
        <span>Sample house rules</span>
      </div>

      <div className="can-i-bring-it__search">
        <div className="can-i-bring-it__combo">
          <input
            id={`${id}-input`}
            name="bring-item"
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-activedescendant={activeRule ? `${id}-option-${activeRule.id}` : undefined}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            value={query}
            placeholder="Try dog, cake or wine…"
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                move(1);
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                move(-1);
              } else if (event.key === "Enter") {
                event.preventDefault();
                if (open && activeRule) choose(activeRule);
                else check();
              } else if (event.key === "Escape" && open) {
                event.preventDefault();
                setOpen(false);
                setActive(-1);
              }
            }}
          />
          {open && (
            <ul ref={listRef} id={`${id}-list`} role="listbox" aria-label="Things guests ask about">
              {filtered.length ? (
                filtered.map((rule, index) => (
                  <li
                    key={rule.id}
                    id={`${id}-option-${rule.id}`}
                    role="option"
                    aria-selected={answer?.kind === "rule" && answer.rule.id === rule.id}
                    data-active={index === active || undefined}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(rule)}
                  >
                    <span>{rule.label}</span>
                    <small>{decisionText({ kind: "rule", rule })}</small>
                  </li>
                ))
              ) : (
                <li role="option" aria-disabled="true" data-empty="true">No rule matches yet</li>
              )}
            </ul>
          )}
        </div>
        <button type="button" className="can-i-bring-it__check" onClick={check}>Check</button>
      </div>

      <div className="can-i-bring-it__answer" role="status" aria-live="polite">
        {!answer && (
          <div className="can-i-bring-it__result" key="empty">
            <strong>Pick a thing to check.</strong>
            <span>The answer comes from the house list, not a guess.</span>
          </div>
        )}
        {answer && (
          <div className="can-i-bring-it__result" key={answerKey(answer)} data-tone={answer.kind === "rule" ? answer.rule.decision : "phone"}>
            <strong className="can-i-bring-it__stamp">{decisionText(answer)}</strong>
            {answer.kind === "rule" ? (
              <span>{answer.rule.reason}</span>
            ) : (
              <span>
                We do not know that one. Call <a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a> and we will check.
              </span>
            )}
          </div>
        )}
      </div>

      <div className="can-i-bring-it__chips" aria-label="Common questions">
        {common.map((rule) => (
          <button key={rule.id} type="button" onClick={() => choose(rule)}>
            {rule.label}
          </button>
        ))}
      </div>
    </div>
  );
}
