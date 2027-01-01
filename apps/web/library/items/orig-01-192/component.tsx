"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

import "./find-on-this-menu.css";

export type MenuFindDish = {
  id: string;
  name: string;
  description: string;
  price: string;
};

export type MenuFindSection = {
  id: string;
  title: string;
  dishes: MenuFindDish[];
};

type FindOnThisMenuProps = {
  sections: MenuFindSection[];
  initialQuery?: string;
  autoDemo?: boolean;
  title?: string;
  className?: string;
};

type RegistryWithWrites = HighlightRegistry & {
  set: (name: string, highlight: Highlight) => void;
  delete: (name: string) => void;
};

const ALL_HIGHLIGHT = "morphe-menu-find";
const CURRENT_HIGHLIGHT = "morphe-menu-find-current";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function countOccurrences(text: string, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return 0;
  const haystack = text.toLowerCase();
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

function markedText(text: string, query: string): ReactNode {
  const needle = query.trim().toLowerCase();
  if (!needle) return text;
  const lower = text.toLowerCase();
  const parts: ReactNode[] = [];
  let cursor = 0;
  let index = lower.indexOf(needle);
  let key = 0;
  while (index !== -1) {
    if (index > cursor) parts.push(text.slice(cursor, index));
    parts.push(<mark key={key}>{text.slice(index, index + needle.length)}</mark>);
    key += 1;
    cursor = index + needle.length;
    index = lower.indexOf(needle, cursor);
  }
  if (!parts.length) return text;
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

function highlightRegistry() {
  if (typeof CSS === "undefined" || !("highlights" in CSS)) return null;
  return CSS.highlights as RegistryWithWrites;
}

function scrollRangeIntoView(root: HTMLElement, range: Range, reduced: boolean) {
  const rootBox = root.getBoundingClientRect();
  const rangeBox = range.getBoundingClientRect();
  const delta = rangeBox.top - rootBox.top - root.clientHeight * 0.32;
  if (Math.abs(delta) < 2) return;
  root.scrollTo({ top: root.scrollTop + delta, behavior: reduced ? "auto" : "smooth" });
}

export default function FindOnThisMenu({
  sections,
  initialQuery = "",
  autoDemo = false,
  title = "Find on this menu",
  className = "",
}: FindOnThisMenuProps) {
  const reactId = useId().replace(/:/g, "");
  const inputId = `${reactId}-input`;
  const rootRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const userInterrupted = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [query, setQuery] = useState(initialQuery);
  const [activeIndex, setActiveIndex] = useState(0);
  const [highlightSupported, setHighlightSupported] = useState(false);

  const searchableText = useMemo(
    () =>
      sections.flatMap((section) => [
        section.title,
        ...section.dishes.flatMap((dish) => [dish.name, dish.description, dish.price]),
      ]),
    [sections],
  );
  const matchCount = useMemo(
    () => searchableText.reduce((total, text) => total + countOccurrences(text, query), 0),
    [query, searchableText],
  );

  useEffect(() => {
    setHighlightSupported(typeof window !== "undefined" && "Highlight" in window && Boolean(highlightRegistry()));
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    setActiveIndex((current) => (matchCount ? Math.min(current, matchCount - 1) : 0));
  }, [matchCount]);

  useEffect(() => {
    if (!autoDemo || reduced !== false) return undefined;
    const word = "herb";
    const timers = word.split("").map((_, index) =>
      window.setTimeout(() => {
        if (!userInterrupted.current) setQuery(word.slice(0, index + 1));
      }, 360 + index * 125),
    );
    timers.push(
      window.setTimeout(() => {
        if (!userInterrupted.current) setActiveIndex(1);
      }, 1420),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, reduced]);

  useLayoutEffect(() => {
    const root = menuRef.current;
    if (!root || !highlightSupported) return undefined;
    const registry = highlightRegistry();
    if (!registry) return undefined;
    const clear = () => {
      registry.delete(ALL_HIGHLIGHT);
      registry.delete(CURRENT_HIGHLIGHT);
    };
    clear();
    const needle = query.trim().toLowerCase();
    if (!needle || !matchCount) return clear;

    const ranges: Range[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const text = node.nodeValue ?? "";
      const lower = text.toLowerCase();
      let index = lower.indexOf(needle);
      while (index !== -1) {
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + needle.length);
        ranges.push(range);
        index = lower.indexOf(needle, index + needle.length);
      }
      node = walker.nextNode();
    }

    if (!ranges.length) return clear;
    const boundedIndex = Math.min(activeIndex, ranges.length - 1);
    const all = new Highlight(...ranges);
    const current = new Highlight(ranges[boundedIndex]);
    current.priority = 1;
    registry.set(ALL_HIGHLIGHT, all);
    registry.set(CURRENT_HIGHLIGHT, current);
    scrollRangeIntoView(root, ranges[boundedIndex], reduced === true);
    return clear;
  }, [activeIndex, highlightSupported, matchCount, query, reduced, sections]);

  useLayoutEffect(() => {
    const root = menuRef.current;
    if (!root || highlightSupported) return;
    const marks = Array.from(root.querySelectorAll("mark"));
    marks.forEach((mark, index) => {
      if (index === activeIndex) mark.setAttribute("data-current", "true");
      else mark.removeAttribute("data-current");
    });
    const active = marks[Math.min(activeIndex, marks.length - 1)];
    if (!active || !query.trim()) return;
    const rootBox = root.getBoundingClientRect();
    const markBox = active.getBoundingClientRect();
    const delta = markBox.top - rootBox.top - root.clientHeight * 0.32;
    if (Math.abs(delta) >= 2) {
      root.scrollTo({ top: root.scrollTop + delta, behavior: reduced === true ? "auto" : "smooth" });
    }
  }, [activeIndex, highlightSupported, query, reduced, sections]);

  const stopAuto = () => {
    userInterrupted.current = true;
  };

  const step = (delta: number) => {
    stopAuto();
    if (!matchCount) return;
    setActiveIndex((current) => (current + delta + matchCount) % matchCount);
  };

  const inputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    step(1);
  };

  const renderText = (text: string) => (highlightSupported ? text : markedText(text, query));
  const shownMatch = matchCount ? activeIndex + 1 : 0;

  return (
    <section ref={rootRef} className={`menu-find ${className}`.trim()} aria-labelledby={`${reactId}-title`}>
      <div className="menu-find__frame">
        <div className="menu-find__head">
          <h2 id={`${reactId}-title`}>{title}</h2>
          <p role="status" aria-live="polite">
            {query.trim() ? `${shownMatch} of ${matchCount}` : "Nothing hidden"}
          </p>
        </div>

        <div className="menu-find__search">
          <label htmlFor={inputId}>Search the menu</label>
          <div className="menu-find__controls">
            <input
              id={inputId}
              type="search"
              name="menu-find"
              autoComplete="off"
              spellCheck={false}
              placeholder="Try herb…"
              value={query}
              onChange={(event) => {
                stopAuto();
                setQuery(event.target.value);
              }}
              onKeyDown={inputKeyDown}
            />
            <button type="button" aria-label="Previous match" disabled={!matchCount} onClick={() => step(-1)}>
              ↑
            </button>
            <button type="button" aria-label="Next match" disabled={!matchCount} onClick={() => step(1)}>
              ↓
            </button>
          </div>
        </div>

        <div className="menu-find__menu" ref={menuRef} tabIndex={-1}>
          {sections.map((section) => (
            <section className="menu-find__section" key={section.id} aria-label={section.title}>
              <h3>{renderText(section.title)}</h3>
              <ul>
                {section.dishes.map((dish) => (
                  <li key={dish.id}>
                    <div className="menu-find__dish-line">
                      <strong>{renderText(dish.name)}</strong>
                      <span>{renderText(dish.price)}</span>
                    </div>
                    <p>{renderText(dish.description)}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
