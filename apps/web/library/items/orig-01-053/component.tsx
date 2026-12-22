"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

import "./dish-word-glossary.css";

export type DishGlossaryTerm = {
  id: string;
  term: string;
  pronunciation: string;
  definition: string;
};

type DishWordGlossaryProps = {
  text: string;
  terms: DishGlossaryTerm[];
  activeTermId?: string | null;
  defaultActiveTermId?: string | null;
  onActiveTermChange?: (termId: string | null) => void;
  className?: string;
};

type TextPart = {
  key: string;
  text: string;
  start: number;
  term?: DishGlossaryTerm;
};

function isWordCharacter(character: string | undefined) {
  return Boolean(character && /[\p{L}\p{N}]/u.test(character));
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function splitText(text: string, terms: DishGlossaryTerm[]): TextPart[] {
  const sorted = [...terms].sort((a, b) => b.term.length - a.term.length);
  const parts: TextPart[] = [];
  let position = 0;

  while (position < text.length) {
    let found: { term: DishGlossaryTerm; index: number; length: number } | null = null;

    for (const term of sorted) {
      if (!term.term) continue;
      const pattern = new RegExp(escapeRegExp(term.term), "giu");
      pattern.lastIndex = position;
      let match = pattern.exec(text);
      while (match) {
        const end = match.index + match[0].length;
        const before = match.index === 0 ? undefined : text[match.index - 1];
        const after = end >= text.length ? undefined : text[end];
        if (!isWordCharacter(before) && !isWordCharacter(after)) {
          if (!found || match.index < found.index || (match.index === found.index && match[0].length > found.length)) {
            found = { term, index: match.index, length: match[0].length };
          }
          break;
        }
        match = pattern.exec(text);
      }
    }

    if (!found) {
      parts.push({ key: `text-${position}`, text: text.slice(position), start: position });
      break;
    }

    if (found.index > position) {
      parts.push({ key: `text-${position}`, text: text.slice(position, found.index), start: position });
    }

    const end = found.index + found.length;
    parts.push({
      key: `term-${found.term.id}-${found.index}`,
      text: text.slice(found.index, end),
      start: found.index,
      term: found.term,
    });
    position = end;
  }

  return parts;
}

export default function DishWordGlossary({
  text,
  terms,
  activeTermId,
  defaultActiveTermId = null,
  onActiveTermChange,
  className = "",
}: DishWordGlossaryProps) {
  const baseId = useId().replace(/:/g, "");
  const [internalActive, setInternalActive] = useState<string | null>(defaultActiveTermId);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = activeTermId === undefined ? internalActive : activeTermId;
  const parts = useMemo(() => splitText(text, terms), [text, terms]);

  const setActive = (termId: string | null) => {
    if (activeTermId === undefined) setInternalActive(termId);
    onActiveTermChange?.(termId);
  };

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openTerm = (termId: string) => {
    clearCloseTimer();
    setActive(termId);
  };

  const closeSoon = () => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setActive(null), 120);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  return (
    <div className={`dish-word-glossary ${className}`.trim()}>
      <p className="dish-word-glossary__text">
        {parts.map((part) => {
          if (!part.term) return <span key={part.key}>{part.text}</span>;

          const term = part.term;
          const targetId = `${baseId}-term-${term.id}`;
          const isActive = active === term.id;
          const align = part.start / Math.max(1, text.length) > 0.55 ? "end" : "start";

          return (
            <span
              key={part.key}
              className="dish-word-glossary__term-shell"
              data-align={align}
              onPointerEnter={() => openTerm(term.id)}
              onPointerLeave={closeSoon}
              onFocus={() => openTerm(term.id)}
              onBlur={closeSoon}
            >
              <a
                className="dish-word-glossary__term"
                href={`#${targetId}`}
                aria-describedby={`${targetId}-definition`}
                data-open={isActive ? "true" : "false"}
                onClick={() => openTerm(term.id)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setActive(null);
                }}
              >
                <dfn>{part.text}</dfn>
              </a>
              {isActive && (
                <span className="dish-word-glossary__popover" role="tooltip">
                  <span className="dish-word-glossary__pronunciation">{term.pronunciation}</span>
                  <span className="dish-word-glossary__definition">{term.definition}</span>
                </span>
              )}
            </span>
          );
        })}
      </p>

      <section className="dish-word-glossary__terms" aria-label="Terms">
        <h3>Terms</h3>
        <dl>
          {terms.map((term) => {
            const targetId = `${baseId}-term-${term.id}`;
            return (
              <div key={term.id} id={targetId} tabIndex={-1} className="dish-word-glossary__term-row">
                <dt>
                  <dfn>{term.term}</dfn>
                  <span>{term.pronunciation}</span>
                </dt>
                <dd id={`${targetId}-definition`}>{term.definition}</dd>
              </div>
            );
          })}
        </dl>
      </section>
    </div>
  );
}
