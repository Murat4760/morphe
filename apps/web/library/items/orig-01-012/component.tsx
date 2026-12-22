"use client";

import { useMemo, useState } from "react";
import "./promo-shot-list.css";

export type PromoShotFilter = "all" | "ready" | "planned" | "shot";

export type PromoShotListProps = {
  className?: string;
  filter?: PromoShotFilter;
  onFilterChange?: (filter: PromoShotFilter) => void;
};

type ShotStatus = Exclude<PromoShotFilter, "all">;

type Shot = {
  number: string;
  subject: string;
  size: string;
  seconds: number;
  status: ShotStatus;
};

const shots: Shot[] = [
  { number: "01", subject: "Bread and butter", size: "Close", seconds: 4, status: "ready" },
  { number: "02", subject: "Soup pour", size: "Detail", seconds: 5, status: "planned" },
  { number: "03", subject: "Dining room", size: "Wide", seconds: 4, status: "shot" },
];

const filters: { value: PromoShotFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ready", label: "Ready" },
  { value: "planned", label: "Planned" },
  { value: "shot", label: "Shot" },
];

const targetSeconds = 20;

export default function PromoShotList({ className = "", filter: controlledFilter, onFilterChange }: PromoShotListProps) {
  const [internalFilter, setInternalFilter] = useState<PromoShotFilter>("all");
  const filter = controlledFilter ?? internalFilter;
  const setFilter = (next: PromoShotFilter) => {
    if (controlledFilter === undefined) setInternalFilter(next);
    onFilterChange?.(next);
  };
  const visibleShots = useMemo(
    () => (filter === "all" ? shots : shots.filter((shot) => shot.status === filter)),
    [filter],
  );
  const visibleSeconds = visibleShots.reduce((sum, shot) => sum + shot.seconds, 0);

  return (
    <section className={`psl-root ${className}`} aria-label="Promo shot list">
      <div className="psl-card">
        <div className="psl-head">
          <div>
            <p className="psl-kicker">Menu promo</p>
            <h2 className="psl-title">Shot plan</h2>
          </div>
          <div className="psl-total" aria-label={`${visibleSeconds} seconds planned out of a ${targetSeconds} second target`}>
            <strong>{visibleSeconds} sec</strong>
            <span>of {targetSeconds} target</span>
          </div>
        </div>
        <div className="psl-filters" aria-label="Filter shots by status">
          <span className="psl-filter-label">Show</span>
          {filters.map((item) => {
            const count = item.value === "all" ? shots.length : shots.filter((shot) => shot.status === item.value).length;
            return (
              <button
                aria-pressed={filter === item.value}
                className="psl-filter"
                key={item.value}
                onClick={() => setFilter(item.value)}
                type="button"
              >
                {item.label} {count}
              </button>
            );
          })}
        </div>
        <p className="psl-sr-only" aria-live="polite">
          {visibleShots.length} shots shown
        </p>
        <div className="psl-list" key={filter}>
          <table className="psl-table">
            <thead>
              <tr>
                <th scope="col">Shot</th>
                <th scope="col">Size</th>
                <th scope="col">Sec</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleShots.map((shot) => (
                <tr className="psl-row" key={shot.number}>
                  <td data-label="Shot">{shot.number} · {shot.subject}</td>
                  <td data-label="Size">{shot.size}</td>
                  <td data-label="Seconds">{shot.seconds}</td>
                  <td data-label="Status">
                    <span className={`psl-status psl-status-${shot.status}`}>{shot.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
