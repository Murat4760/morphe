"use client";

/**
 * SplitFlap, an airport departure board. Every cell is a split-flap unit
 * with a top and bottom half; when its character changes it flips through
 * the drum (in alphabet order, like the real thing) with a two-half 3D fold,
 * and cells settle in a staggered cascade.
 *
 * Exports
 * - <SplitFlap value length? charset? stagger? flipMs? />  one row of cells.
 * - <FlapBoard rows columns />                            a whole board.
 *
 * SplitFlap props
 * - value: string            Text to show. Uppercased, padded/clipped to `length`.
 * - length?: number          Number of cells. Default value.length.
 * - charset?: string         Drum order. Default " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/".
 * - flipMs?: number          Duration of one flap in ms. Default 90.
 * - maxSteps?: number        Max flaps per change (long trips skip ahead). Default 14.
 * - stagger?: number         ms delay per cell from left. Default 24.
 * - delay?: number           Extra ms before this row starts. Default 0.
 * - tone?: string            Character colour, e.g. a status colour.
 * - label?: string           Accessible text (defaults to the trimmed value).
 * CSS vars on .fd-sf root: --fd-sf-w, --fd-sf-h (cell size), --fd-sf-bg, --fd-sf-fg, --fd-sf-gap.
 *
 * Accessibility: each row is one text node for assistive tech (role="text"
 * fallback via a visually hidden copy); flaps are aria-hidden. Wrap a board in
 * a <table> (as in FlapBoard) so screen readers can navigate it.
 * Reduced motion: cells change instantly.
 * Browser support: all evergreen browsers (3D transforms, backface-visibility).
 */
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import "./split-flap.css";

const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/";

export interface SplitFlapProps {
  value: string;
  length?: number;
  charset?: string;
  flipMs?: number;
  maxSteps?: number;
  stagger?: number;
  delay?: number;
  tone?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/** One split-flap cell. All animation is imperative, React renders it once per target char. */
function Cell({ target, charset, flipMs, maxSteps, delay }: { target: string; charset: string; flipMs: number; maxSteps: number; delay: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(target);
  const timer = useRef(0);

  useEffect(() => {
    const root = el.current;
    if (!root) return;
    const q = (s: string) => root.querySelector<HTMLElement>(s)!;
    const top = q(".fd-sf-top b");
    const bot = q(".fd-sf-bot b");
    const fTop = q(".fd-sf-ftop b");
    const fBot = q(".fd-sf-fbot b");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches && !root.closest("[data-preview-item]");
    window.clearTimeout(timer.current);
    if (reduced || shown.current === target) {
      shown.current = target;
      top.textContent = bot.textContent = fTop.textContent = fBot.textContent = target;
      root.removeAttribute("data-flip");
      return;
    }
    // build the path through the drum
    const from = Math.max(0, charset.indexOf(shown.current));
    const to = charset.indexOf(target);
    const path: string[] = [];
    if (to < 0) path.push(target);
    else {
      let i = from;
      while (i !== to) {
        i = (i + 1) % charset.length;
        path.push(charset[i]);
      }
    }
    const seq = path.length > maxSteps ? path.slice(path.length - maxSteps) : path;
    let k = 0;
    const step = () => {
      const next = seq[k];
      const cur = shown.current;
      // static halves: top shows next, bottom still shows current; flaps carry the fold
      top.textContent = next;
      bot.textContent = cur;
      fTop.textContent = cur;
      fBot.textContent = next;
      // alternate between two identical animations to restart without a reflow
      root.setAttribute("data-flip", k % 2 ? "b" : "a");
      shown.current = next;
      k++;
      // last flap gets a little extra time to land
      const d = k >= seq.length ? flipMs * 1.6 : flipMs * (0.85 + Math.random() * 0.3);
      timer.current = window.setTimeout(() => {
        bot.textContent = next;
        if (k < seq.length) step();
        else root.removeAttribute("data-flip");
      }, d);
    };
    timer.current = window.setTimeout(step, delay);
    return () => window.clearTimeout(timer.current);
  }, [target, charset, flipMs, maxSteps, delay]);

  const c = shown.current;
  return (
    <span ref={el} className="fd-sf-cell" aria-hidden="true">
      <span className="fd-sf-top"><b>{c}</b></span>
      <span className="fd-sf-bot"><b>{c}</b></span>
      <span className="fd-sf-ftop"><b>{c}</b></span>
      <span className="fd-sf-fbot"><b>{c}</b></span>
    </span>
  );
}

export function SplitFlap({
  value,
  length,
  charset = DRUM,
  flipMs = 90,
  maxSteps = 14,
  stagger = 24,
  delay = 0,
  tone,
  label,
  className,
  style,
}: SplitFlapProps) {
  const n = length ?? value.length;
  const v = value.toUpperCase().padEnd(n, " ").slice(0, n);
  return (
    <span className={`fd-sf${className ? " " + className : ""}`} style={{ ["--fd-sf-dur" as string]: `${flipMs}ms`, ...style, ...(tone ? { ["--fd-sf-fg" as string]: tone } : null) }}>
      <span className="fd-sf-sr">{label ?? value.trim()}</span>
      {Array.from(v).map((ch, i) => (
        <Cell key={i} target={ch} charset={charset} flipMs={flipMs} maxSteps={maxSteps} delay={delay + i * stagger} />
      ))}
    </span>
  );
}

/* ───────────────────────── board ───────────────────────── */

export type FlapColumn = { key: string; label: string; length: number; align?: "start" | "end" };
export type FlapRow = Record<string, string> & { id: string; tone?: string };

export function FlapBoard({ columns, rows, caption, className }: { columns: FlapColumn[]; rows: FlapRow[]; caption?: string; className?: string }) {
  return (
    <table className={`fd-sf-board${className ? " " + className : ""}`}>
      {caption && <caption className="fd-sf-sr">{caption}</caption>}
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} scope="col">{c.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, ri) => (
          <tr key={r.id}>
            {columns.map((c, ci) => {
              const raw = r[c.key] ?? "";
              const val = c.align === "end" ? raw.padStart(c.length, " ") : raw;
              return (
                <td key={c.key}>
                  <SplitFlap value={val} label={raw} length={c.length} delay={ri * 90 + ci * 60} tone={c.key === "status" ? r.tone : undefined} />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
