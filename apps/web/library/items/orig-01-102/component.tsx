"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";

import "./bill-splitter.css";

export type BillSplitMode = "even" | "dish";

export type BillLine = {
  id: string;
  name: string;
  priceCents: number;
  quantity?: number;
};

export type BillAssignments = Record<string, string[]>;

export type BillGuest = {
  id: string;
  label: string;
};

export type BillSplitResult = {
  subtotalCents: number;
  tipCents: number;
  grandCents: number;
  guestTotals: Record<string, number>;
  lineTotals: Record<string, number>;
  remainderGuests: string[];
};

export type BillSplitterStateOptions = {
  guestCount?: number;
  initialMode?: BillSplitMode;
  initialTipPercent?: number;
  initialAssignments?: BillAssignments;
};

export type BillSplitterProps = {
  lines: BillLine[];
  mode: BillSplitMode;
  tipPercent: number;
  assignments: BillAssignments;
  onModeChange: (mode: BillSplitMode) => void;
  onTipPercentChange: (percent: number) => void;
  onToggleAssignee: (lineId: string, guestId: string) => void;
  guestCount?: number;
  tipOptions?: number[];
  currency?: string;
  locale?: string;
  title?: string;
  className?: string;
};

const alphabet = ["A", "B", "C", "D", "E", "F"];

function clampGuestCount(value: number) {
  if (!Number.isFinite(value)) return 3;
  return Math.min(6, Math.max(2, Math.round(value)));
}

function guestsForCount(count: number): BillGuest[] {
  return alphabet.slice(0, clampGuestCount(count)).map((letter) => ({
    id: letter,
    label: `Guest ${letter}`,
  }));
}

function lineTotal(line: BillLine) {
  const quantity = Math.max(1, Math.round(line.quantity ?? 1));
  return Math.max(0, Math.round(line.priceCents)) * quantity;
}

function orderedGuestIds(ids: string[], guests: BillGuest[]) {
  const order = new Map(guests.map((guest, index) => [guest.id, index]));
  return [...new Set(ids)]
    .filter((id) => order.has(id))
    .sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
}

function normaliseAssignments(lines: BillLine[], assignments: BillAssignments, guests: BillGuest[]) {
  const everyone = guests.map((guest) => guest.id);
  const normalised: BillAssignments = {};
  for (const line of lines) {
    const chosen = orderedGuestIds(assignments[line.id] ?? [], guests);
    normalised[line.id] = chosen.length ? chosen : everyone;
  }
  return normalised;
}

function splitEvenly(totalCents: number, ids: string[]) {
  const count = Math.max(1, ids.length);
  const base = Math.floor(totalCents / count);
  const remainder = totalCents - base * count;
  const shares: Record<string, number> = {};
  ids.forEach((id, index) => {
    shares[id] = base + (index < remainder ? 1 : 0);
  });
  return { shares, recipients: ids.slice(0, remainder) };
}

function allocateTipByFood(tipCents: number, foodTotals: Record<string, number>, subtotalCents: number, ids: string[]) {
  if (!tipCents) return { shares: Object.fromEntries(ids.map((id) => [id, 0])), recipients: [] as string[] };
  if (subtotalCents <= 0) return splitEvenly(tipCents, ids);

  const shares: Record<string, number> = {};
  const fractions = ids.map((id, index) => {
    const numerator = tipCents * Math.max(0, foodTotals[id] ?? 0);
    const base = Math.floor(numerator / subtotalCents);
    shares[id] = base;
    return { id, index, remainder: numerator % subtotalCents };
  });
  let leftover = tipCents - Object.values(shares).reduce((sum, cents) => sum + cents, 0);
  const order = fractions.sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  const recipients: string[] = [];
  for (const entry of order) {
    if (!leftover) break;
    shares[entry.id] += 1;
    recipients.push(entry.id);
    leftover -= 1;
  }
  return { shares, recipients };
}

export function calculateBillSplit(
  lines: BillLine[],
  mode: BillSplitMode,
  tipPercent: number,
  assignments: BillAssignments,
  guestCount = 3,
): BillSplitResult {
  const guests = guestsForCount(guestCount);
  const ids = guests.map((guest) => guest.id);
  const lineTotals: Record<string, number> = {};
  const subtotalCents = lines.reduce((sum, line) => {
    const total = lineTotal(line);
    lineTotals[line.id] = total;
    return sum + total;
  }, 0);
  const tipCents = Math.round((subtotalCents * Math.max(0, tipPercent)) / 100);
  const grandCents = subtotalCents + tipCents;
  const guestTotals = Object.fromEntries(ids.map((id) => [id, 0]));
  const remainder = new Set<string>();

  if (mode === "even") {
    const even = splitEvenly(grandCents, ids);
    ids.forEach((id) => {
      guestTotals[id] = even.shares[id] ?? 0;
    });
    even.recipients.forEach((id) => remainder.add(id));
  } else {
    const normalised = normaliseAssignments(lines, assignments, guests);
    for (const line of lines) {
      const shares = splitEvenly(lineTotals[line.id] ?? 0, normalised[line.id]);
      for (const [id, cents] of Object.entries(shares.shares)) {
        guestTotals[id] += cents;
      }
      shares.recipients.forEach((id) => remainder.add(id));
    }
    const tip = allocateTipByFood(tipCents, guestTotals, subtotalCents, ids);
    ids.forEach((id) => {
      guestTotals[id] += tip.shares[id] ?? 0;
    });
    tip.recipients.forEach((id) => remainder.add(id));
  }

  return {
    subtotalCents,
    tipCents,
    grandCents,
    guestTotals,
    lineTotals,
    remainderGuests: ids.filter((id) => remainder.has(id)),
  };
}

export function useBillSplitterState(lines: BillLine[], options: BillSplitterStateOptions = {}) {
  const guestCount = clampGuestCount(options.guestCount ?? 3);
  const guests = useMemo(() => guestsForCount(guestCount), [guestCount]);
  const everyone = useMemo(() => guests.map((guest) => guest.id), [guests]);
  const [mode, setMode] = useState<BillSplitMode>(options.initialMode ?? "even");
  const [tipPercent, setTipPercent] = useState(options.initialTipPercent ?? 10);
  const [assignments, setAssignments] = useState<BillAssignments>(() =>
    normaliseAssignments(lines, options.initialAssignments ?? {}, guests),
  );

  const toggleAssignee = useCallback(
    (lineId: string, guestId: string) => {
      setAssignments((current) => {
        const selected = orderedGuestIds(current[lineId] ?? everyone, guests);
        const next = selected.includes(guestId)
          ? selected.filter((id) => id !== guestId)
          : orderedGuestIds([...selected, guestId], guests);
        if (!next.length) return current;
        return { ...current, [lineId]: next };
      });
    },
    [everyone, guests],
  );

  return useMemo(
    () => ({ mode, tipPercent, assignments, setMode, setTipPercent, toggleAssignee }),
    [mode, tipPercent, assignments, toggleAssignee],
  );
}

function usePreviewReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function RollingAmount({
  cents,
  reduced,
  format,
}: {
  cents: number;
  reduced: boolean;
  format: (cents: number) => string;
}) {
  const [roll, setRoll] = useState({ current: cents, outgoing: null as number | null, version: 0 });

  if (roll.current !== cents) {
    setRoll({
      current: cents,
      outgoing: reduced ? null : roll.current,
      version: roll.version + 1,
    });
  }

  const rolling = roll.outgoing !== null && !reduced;
  return (
    <span className="bsp-amount">
      <span className="bsp-sr-only">{format(cents)}</span>
      <span className="bsp-amount-window" aria-hidden="true">
        <span
          className="bsp-amount-track"
          key={roll.version}
          data-rolling={rolling ? "true" : "false"}
          onAnimationEnd={() => {
            setRoll((current) => (current.outgoing === null ? current : { ...current, outgoing: null }));
          }}
        >
          {roll.outgoing !== null && !reduced && <span className="bsp-amount-line">{format(roll.outgoing)}</span>}
          <span className="bsp-amount-line">{format(roll.current)}</span>
        </span>
      </span>
    </span>
  );
}

export default function BillSplitter({
  lines,
  mode,
  tipPercent,
  assignments,
  onModeChange,
  onTipPercentChange,
  onToggleAssignee,
  guestCount = 3,
  tipOptions = [0, 10, 15],
  currency = "GBP",
  locale = "en-GB",
  title = "Split the bill",
  className = "",
}: BillSplitterProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePreviewReducedMotion(rootRef);
  const reduced = reducedMotion !== false;
  const guests = useMemo(() => guestsForCount(guestCount), [guestCount]);
  const result = useMemo(
    () => calculateBillSplit(lines, mode, tipPercent, assignments, guestCount),
    [lines, mode, tipPercent, assignments, guestCount],
  );
  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale, currency],
  );
  const formatCents = useCallback((cents: number) => money.format(cents / 100), [money]);
  const listFormat = useMemo(() => new Intl.ListFormat(locale, { style: "short", type: "conjunction" }), [locale]);
  const remainderNames = result.remainderGuests.map((id) => `Guest ${id}`);
  const roundingText = remainderNames.length
    ? `Leftover cents go to ${listFormat.format(remainderNames)}; totals add up.`
    : "No leftover cents; totals add up.";
  const statusText = guests
    .map((guest) => `${guest.label} ${formatCents(result.guestTotals[guest.id] ?? 0)}`)
    .join(", ");

  return (
    <section ref={rootRef} className={`bsp ${className}`.trim()} aria-label={title}>
      <div className="bsp-card">
        <header className="bsp-head">
          <div className="bsp-heading">
            <p className="bsp-kicker">Table bill</p>
            <h2 className="bsp-title">{title}</h2>
          </div>
          <output className="bsp-grand" aria-label={`Total ${formatCents(result.grandCents)}`}>
            <strong>
              <RollingAmount cents={result.grandCents} reduced={reduced} format={formatCents} />
            </strong>
            <span>total</span>
          </output>
        </header>

        <div className="bsp-controls">
          <div className="bsp-group" role="group" aria-label="Split method">
            <button
              type="button"
              className="bsp-control-button"
              data-active={mode === "even"}
              aria-pressed={mode === "even"}
              onClick={() => onModeChange("even")}
            >
              Evenly
            </button>
            <button
              type="button"
              className="bsp-control-button"
              data-active={mode === "dish"}
              aria-pressed={mode === "dish"}
              onClick={() => onModeChange("dish")}
            >
              By dish
            </button>
          </div>
          <div className="bsp-group" role="group" aria-label="Tip share">
            {tipOptions.map((option) => (
              <button
                type="button"
                className="bsp-control-button bsp-tip-button"
                data-active={tipPercent === option}
                aria-pressed={tipPercent === option}
                key={option}
                onClick={() => onTipPercentChange(option)}
              >
                {option}%
              </button>
            ))}
          </div>
        </div>

        <div className="bsp-body">
          <div className="bsp-panel" key={mode}>
            {mode === "even" ? (
              <div className="bsp-lines" aria-label="Bill lines shared evenly">
                {lines.map((line) => (
                  <article className="bsp-line bsp-line-even" key={line.id}>
                    <h3>{line.quantity && line.quantity > 1 ? `${line.quantity} × ${line.name}` : line.name}</h3>
                    <strong>{formatCents(result.lineTotals[line.id] ?? 0)}</strong>
                    <span>Shared</span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="bsp-lines" aria-label="Bill lines by dish">
                {lines.map((line) => {
                  const chosen = orderedGuestIds(assignments[line.id] ?? [], guests);
                  return (
                    <article className="bsp-line" key={line.id}>
                      <h3>{line.quantity && line.quantity > 1 ? `${line.quantity} × ${line.name}` : line.name}</h3>
                      <strong>{formatCents(result.lineTotals[line.id] ?? 0)}</strong>
                      <div className="bsp-assignees" role="group" aria-label={`Who shares ${line.name}`}>
                        {guests.map((guest) => {
                          const active = chosen.includes(guest.id);
                          return (
                            <button
                              type="button"
                              key={guest.id}
                              data-active={active}
                              aria-pressed={active}
                              aria-label={`${active ? "Remove" : "Add"} ${guest.label} ${active ? "from" : "to"} ${line.name}`}
                              onClick={() => onToggleAssignee(line.id, guest.id)}
                            >
                              {guest.id}
                            </button>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="bsp-totals">
          {guests.map((guest) => (
            <div className="bsp-guest" key={guest.id}>
              <span className="bsp-guest-letter" aria-hidden="true">{guest.id}</span>
              <strong>
                <RollingAmount cents={result.guestTotals[guest.id] ?? 0} reduced={reduced} format={formatCents} />
              </strong>
              <span className="bsp-sr-only">{`${guest.label} total`}</span>
            </div>
          ))}
        </div>

        <p className="bsp-rounding">{roundingText}</p>
        <p className="bsp-sr-only" role="status">{statusText}</p>
      </div>
    </section>
  );
}
