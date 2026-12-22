"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import "./growing-category-trail.css";

export interface CategoryTrailNode {
  label: string;
  detail?: string;
  children?: CategoryTrailNode[];
}

export interface GrowingCategoryTrailProps {
  items: CategoryTrailNode[];
  rootLabel?: string;
  title?: string;
  rowsLabel?: string;
  itemNoun?: string;
  itemNounPlural?: string;
  emptyText?: string;
  /** Open the first two branches after mount, matching the upstream demo walk. */
  autoOpen?: boolean;
  className?: string;
}

interface Crumb {
  id: number;
  label: string;
  depth: number;
  entering?: boolean;
  exiting?: boolean;
  outOrder?: number;
}

function reducedMotionHere(root: HTMLElement | null) {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !root?.closest("[data-preview-item]")
  );
}

function scrollTrailEnd(root: HTMLElement | null, reduced: boolean) {
  requestAnimationFrame(() => {
    const list = root?.querySelector(".crumbs");
    if (!(list instanceof HTMLElement) || list.scrollWidth <= list.clientWidth) {
      return;
    }
    list.scrollTo({
      left: list.scrollWidth,
      behavior: reduced ? "auto" : "smooth",
    });
  });
}

function childrenAtPath(
  items: CategoryTrailNode[],
  path: string[],
): CategoryTrailNode[] {
  let current = items;
  for (const label of path) {
    const next = current.find((item) => item.label === label);
    if (!next?.children) return [];
    current = next.children;
  }
  return current;
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 20 16" aria-hidden="true">
      <path d="M1.5 3.5 a1.5 1.5 0 0 1 1.5 -1.5 h4 l2 2 h8 a1.5 1.5 0 0 1 1.5 1.5 v8 a1.5 1.5 0 0 1 -1.5 1.5 h-14 a1.5 1.5 0 0 1 -1.5 -1.5 Z" />
    </svg>
  );
}

export default function GrowingCategoryTrail({
  items,
  rootLabel = "Shared",
  title = "Shared drive",
  rowsLabel = "Folders",
  itemNoun = "folder",
  itemNounPlural,
  emptyText = "Nothing in this category yet.",
  autoOpen = false,
  className,
}: GrowingCategoryTrailProps) {
  const headingId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const nextId = useRef(1);
  const timersRef = useRef<number[]>([]);
  const foldGeneration = useRef(0);
  const [crumbs, setCrumbs] = useState<Crumb[]>([
    { id: 0, label: rootLabel, depth: 0 },
  ]);

  const open = useCallback((label: string, expectedLiveCount?: number) => {
    const id = nextId.current;
    nextId.current += 1;
    foldGeneration.current += 1;
    setCrumbs((current) => {
      const live = current.filter((crumb) => !crumb.exiting);
      if (
        expectedLiveCount !== undefined &&
        live.length !== expectedLiveCount
      ) {
        return current;
      }
      return [
        ...live,
        { id, label, depth: live.length, entering: true },
      ];
    });
    scrollTrailEnd(
      rootRef.current,
      reducedMotionHere(rootRef.current),
    );
    const timer = window.setTimeout(() => {
      setCrumbs((current) =>
        current.map((crumb) =>
          crumb.id === id ? { ...crumb, entering: false } : crumb,
        ),
      );
    }, 700);
    timersRef.current.push(timer);
  }, []);

  const up = (depth: number) => {
    const reduced = reducedMotionHere(rootRef.current);
    const generation = foldGeneration.current + 1;
    foldGeneration.current = generation;
    setCrumbs((current) => {
      const live = current.filter((crumb) => !crumb.exiting);
      if (depth >= live.length - 1) return current;
      if (reduced) return live.slice(0, depth + 1);
      const keep = live.slice(0, depth + 1);
      const gone = live.slice(depth + 1);
      const count = gone.length;
      const folded = gone.map((crumb, index) => ({
        ...crumb,
        entering: false,
        exiting: true,
        outOrder: count - 1 - index,
      }));
      return [...keep, ...folded];
    });
    scrollTrailEnd(rootRef.current, reduced);
    if (!reduced) {
      const timer = window.setTimeout(() => {
        if (foldGeneration.current !== generation) return;
        setCrumbs((current) =>
          current.filter((crumb) => !crumb.exiting),
        );
      }, 700);
      timersRef.current.push(timer);
    }
  };

  const autoLabels = useMemo(() => {
    const first = items.find((item) => item.children?.length);
    const second = first?.children?.find((item) => item.children?.length);
    return [first?.label, second?.label] as const;
  }, [items]);

  useEffect(() => {
    if (!autoOpen || reducedMotionHere(rootRef.current)) return undefined;
    const [first, second] = autoLabels;
    const timers = [
      window.setTimeout(() => {
        if (first) open(first, 1);
      }, 500),
      window.setTimeout(() => {
        if (second) open(second, 2);
      }, 1200),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoLabels, autoOpen, open]);

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const liveCrumbs = crumbs.filter((crumb) => !crumb.exiting);
  const currentPath = liveCrumbs.slice(1).map((crumb) => crumb.label);
  const currentItems = childrenAtPath(items, currentPath);
  const plural = itemNounPlural ?? `${itemNoun}s`;
  const count = currentItems.length
    ? `${currentItems.length} ${currentItems.length === 1 ? itemNoun : plural}`
    : "Empty";
  const lastLiveId = liveCrumbs[liveCrumbs.length - 1]?.id;
  const orderedCrumbs = [...crumbs].sort(
    (a, b) => a.depth - b.depth || a.id - b.id,
  );
  const rootClass = [
    "growing-category-trail",
    "drive",
    "sheet",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      aria-labelledby={headingId}
      className={rootClass}
      ref={rootRef}
    >
      <header className="drive-head">
        <h1 id={headingId}>{title}</h1>
        <p className="count mute num">{count}</p>
      </header>
      <nav aria-label="Breadcrumb" className="trail">
        <ol className="crumbs">
          {orderedCrumbs.map((crumb) => (
            <li
              className={[
                "crumb",
                crumb.entering ? "crumb-in" : "",
                crumb.exiting ? "crumb-out" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              inert={crumb.exiting || undefined}
              key={crumb.id}
              style={
                crumb.exiting
                  ? ({ "--crumb-o": crumb.outOrder ?? 0 } as CSSProperties)
                  : undefined
              }
            >
              <span className="crumb-body">
                <button
                  aria-current={crumb.id === lastLiveId ? "page" : undefined}
                  onClick={() => up(crumb.depth)}
                  type="button"
                >
                  {crumb.label}
                </button>
              </span>
            </li>
          ))}
        </ol>
      </nav>
      <ul aria-label={rowsLabel} className="rows">
        {currentItems.length === 0 ? (
          <li className="row-empty">{emptyText}</li>
        ) : (
          currentItems.map((item, index) => {
            const branch = Boolean(item.children?.length);
            const note =
              item.detail ??
              (branch
                ? `${item.children?.length ?? 0} inside`
                : "empty");
            const content = (
              <>
                <FolderIcon />
                <span>{item.label}</span>
                <small className="num">{note}</small>
              </>
            );
            return (
              <li
                key={item.label}
                style={{ "--row-i": index } as CSSProperties}
              >
                {branch ? (
                  <button
                    className="row"
                    onClick={() => open(item.label)}
                    type="button"
                  >
                    {content}
                  </button>
                ) : (
                  <div className="row row-leaf">{content}</div>
                )}
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
