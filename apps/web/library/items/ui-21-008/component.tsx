"use client";

/**
 * ExpandableTable, a table whose rows expand to reveal a detail panel. The
 * panel opens with a smooth, measured-free height animation using the
 * grid-template-rows 0fr → 1fr technique, so content of any height works.
 *
 * Props: data, columns, getRowId, renderDetail(row), caption, single (only
 * one row open at a time), expanded / onExpandedChange (controlled) or
 * defaultExpanded, theme.
 * Column: { key, header, align?, width?, render?, narrowHide? }
 *
 * Browser support: grid-template-rows interpolation needs Chrome 107, Safari
 * 16, Firefox 66; older browsers snap open without the animation.
 * Accessibility: every row has a disclosure button (aria-expanded,
 * aria-controls) in the first cell; the collapsed panel is visibility:hidden
 * so nothing inside it is focusable or announced; Enter / Space on the button
 * toggle; the whole row is also clickable for pointer users (ignored when the
 * click lands on an interactive child). Panels are role="region" labelled by
 * the row's disclosure button.
 * Reduced motion: the panel appears instantly.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import "./expandable-table.css";

export interface ExpandableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  width?: number | string;
  render?: (row: T) => ReactNode;
  narrowHide?: boolean;
}

export interface ExpandableTableProps<T> {
  data: T[];
  columns: ExpandableColumn<T>[];
  getRowId: (row: T) => string;
  renderDetail: (row: T) => ReactNode;
  caption: string;
  single?: boolean;
  defaultExpanded?: string[];
  expanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Accessible label for the disclosure button of a row. */
  rowLabel?: (row: T) => string;
  theme?: "light" | "dark";
  className?: string;
}

/** Tracks whether the table's own container is narrow, so hidden columns are not rendered at all (keeps colSpan rows correct). */
function useNarrow(max: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const f = () => setNarrow(el.clientWidth <= max);
    f();
    const ro = new ResizeObserver(f);
    ro.observe(el);
    return () => ro.disconnect();
  }, [max]);
  return [ref, narrow] as const;
}
export function ExpandableTable<T>({
  data,
  columns,
  getRowId,
  renderDetail,
  caption,
  single = false,
  defaultExpanded = [],
  expanded,
  onExpandedChange,
  rowLabel,
  theme,
  className,
}: ExpandableTableProps<T>) {
  const uid = useId();
  const [cardRef, narrow] = useNarrow(720);
  const cols = narrow ? columns.filter((c) => !c.narrowHide) : columns;
  const [inner, setInner] = useState<string[]>(defaultExpanded);
  const open = expanded ?? inner;
  const set = (next: string[]) => {
    if (expanded === undefined) setInner(next);
    onExpandedChange?.(next);
  };
  const toggle = (id: string) => {
    const on = open.includes(id);
    set(on ? open.filter((x) => x !== id) : single ? [id] : [...open, id]);
  };

  return (
    <div className={`fd-et${className ? " " + className : ""}`} data-fd-theme={theme}>
      <div className="fd-et-card" ref={cardRef}>
        <div className="fd-et-scroll" role="region" aria-label={`${caption}, scrollable`} tabIndex={0}>
          <table className="fd-et-table">
            <caption className="fd-et-sr">{caption}</caption>
            <thead>
              <tr>
                <th scope="col" className="fd-et-th" style={{ width: "var(--fd-et-expand-width, 52px)" }}><span className="fd-et-sr">Expand</span></th>
                {cols.map((c) => (
                  <th key={c.key} scope="col" className="fd-et-th" data-align={c.align ?? "left"} data-nh={c.narrowHide ? "" : undefined} style={c.width ? { width: c.width } : undefined}>
                    {c.header}
                  </th>
                ))}
              </tr>
            </thead>
            {data.map((r, i) => {
              const id = getRowId(r);
              const on = open.includes(id);
              const btn = `${uid}-b${i}`;
              const panel = `${uid}-p${i}`;
              return (
                <tbody key={id} className="fd-et-group" data-open={on ? "" : undefined}>
                  <tr
                    className="fd-et-row"
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest("button,a,input,select,textarea,[role=button]")) return;
                      toggle(id);
                    }}
                  >
                    <td className="fd-et-td fd-et-lead">
                      <button type="button" id={btn} className="fd-et-chev" aria-expanded={on} aria-controls={panel} aria-label={rowLabel ? rowLabel(r) : `Toggle details for row ${i + 1}`} onClick={() => toggle(id)}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" /></svg>
                      </button>
                    </td>
                    {cols.map((c) => (
                      <td key={c.key} className="fd-et-td" data-align={c.align ?? "left"} data-nh={c.narrowHide ? "" : undefined}>
                        {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "")}
                      </td>
                    ))}
                  </tr>
                  <tr className="fd-et-drow">
                    <td className="fd-et-dtd" colSpan={cols.length + 1}>
                      <div className="fd-et-collapse" id={panel} role="region" aria-labelledby={btn}>
                        <div className="fd-et-clip">
                          <div className="fd-et-detail">{renderDetail(r)}</div>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              );
            })}
          </table>
        </div>
      </div>
    </div>
  );
}


/* ───────────────────────────── demo ───────────────────────────── */

