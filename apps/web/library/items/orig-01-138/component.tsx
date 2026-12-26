"use client";

import { useId, useState } from "react";

import "./plain-words-policy.css";

export type PolicyRule = {
  id: string;
  plain: string;
  full: string;
  amount?: string;
};

type PlainWordsPolicyProps = {
  title?: string;
  rules: PolicyRule[];
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
  className?: string;
};

export default function PlainWordsPolicy({
  title = "Booking rules in plain words",
  rules,
  openId,
  defaultOpenId = null,
  onOpenChange,
  className = "",
}: PlainWordsPolicyProps) {
  const reactId = useId().replace(/:/g, "");
  const controlled = openId !== undefined;
  const [internalOpen, setInternalOpen] = useState<string | null>(defaultOpenId);
  const activeId = controlled ? openId : internalOpen;
  const orderedRules = [...rules].sort((a, b) => Number(Boolean(b.amount)) - Number(Boolean(a.amount)));

  const toggle = (id: string) => {
    const next = activeId === id ? null : id;
    if (!controlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <section className={`pwp ${className}`.trim()} aria-label={title}>
      <div className="pwp-card">
        <div className="pwp-head">
          <h2>{title}</h2>
          <p>Exact wording sits under each rule.</p>
        </div>
        {rules.length > 0 ? (
          <ul className="pwp-list">
            {orderedRules.map((rule) => {
              const open = rule.id === activeId;
              const panelId = `${reactId}-${rule.id}-full`;
              return (
                <li className="pwp-rule" data-open={open} data-cost={Boolean(rule.amount)} key={rule.id}>
                  <button
                    type="button"
                    className="pwp-toggle"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => toggle(rule.id)}
                  >
                    {rule.amount && <span className="pwp-amount">{rule.amount}</span>}
                    <span className="pwp-plain">{rule.plain}</span>
                    <span className="pwp-cue">{open ? "Hide" : "Full text"}</span>
                  </button>
                  <div className="pwp-panel" id={panelId} aria-hidden={!open} inert={!open}>
                    <div className="pwp-panel-inner">
                      <p>{rule.full}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="pwp-empty">No booking rules are available.</p>
        )}
      </div>
    </section>
  );
}
