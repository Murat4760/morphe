"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import "./recipe-index-box.css";

export type IndexRecipe = {
  id: string;
  tab: string;
  title: string;
  yield: string;
  time: string;
  lines: string[];
  footer: string;
};

type RecipeIndexBoxProps = {
  recipes: IndexRecipe[];
  autoDemo?: boolean;
  className?: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function RecipeIndexBox({ recipes, autoDemo = false, className = "" }: RecipeIndexBoxProps) {
  const rootRef = useRef<HTMLElement>(null);
  const baseId = useId().replace(/:/g, "");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const interruptedRef = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const count = recipes.length;
  const activeIndex = count ? Math.min(selectedIndex, count - 1) : -1;
  const active = activeIndex >= 0 ? recipes[activeIndex] : null;

  const choose = (index: number, user = false, focus = false) => {
    if (!count) return;
    if (user) interruptedRef.current = true;
    const next = Math.max(0, Math.min(index, count - 1));
    setSelectedIndex(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  useEffect(() => {
    if (!autoDemo || reduced !== false || count < 2) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interruptedRef.current) choose(1);
      }, 520),
      window.setTimeout(() => {
        if (!interruptedRef.current) choose(Math.min(2, count - 1));
      }, 3100),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [autoDemo, count, reduced]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!count || activeIndex < 0) return;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (activeIndex + 1) % count;
    if (event.key === "ArrowLeft") next = (activeIndex - 1 + count) % count;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = count - 1;
    if (next === null) return;
    event.preventDefault();
    choose(next, true, true);
  };

  return (
    <section ref={rootRef} className={`rib-root ${className}`} aria-label="Recipe index box">
      <div className="rib-tin">
        <div className="rib-tabs" role="tablist" aria-label="Recipe cards" onKeyDown={onKeyDown}>
          {recipes.map((recipe, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={recipe.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${recipe.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${recipe.id}`}
                tabIndex={selected ? 0 : -1}
                className="rib-tab"
                onClick={() => choose(index, true)}
              >
                {recipe.tab}
              </button>
            );
          })}
        </div>
        {active ? (
          <div className="rib-stack" key={active.id}>
            <span className="rib-back rib-back-one" aria-hidden="true" />
            <span className="rib-back rib-back-two" aria-hidden="true" />
            {recipes.map((recipe) => {
              const selected = recipe.id === active.id;
              return (
                <article
                  key={recipe.id}
                  className="rib-card"
                  role="tabpanel"
                  id={`${baseId}-panel-${recipe.id}`}
                  aria-labelledby={`${baseId}-tab-${recipe.id}`}
                  hidden={!selected}
                  tabIndex={0}
                >
                  <header className="rib-card-head">
                    <h2 className="rib-title">{recipe.title}</h2>
                    <p className="rib-meta">{recipe.yield} · {recipe.time}</p>
                  </header>
                  <ul className="rib-lines">
                    {recipe.lines.slice(0, 4).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <p className="rib-footer">{recipe.footer}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="rib-empty">No recipe cards are in the tin.</p>
        )}
      </div>
    </section>
  );
}
