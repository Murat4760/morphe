"use client";

import "./team-tenure-bars.css";

export type TenureRole = {
  role: string;
  joinedYear: number;
};

type TeamTenureBarsProps = {
  roles: TenureRole[];
  currentYear?: number;
  title?: string;
  className?: string;
};

function yearCount(joinedYear: number, currentYear: number) {
  return Math.max(0, currentYear - joinedYear);
}

export default function TeamTenureBars({
  roles,
  currentYear = new Date().getFullYear(),
  title = "Years across the team",
  className = "",
}: TeamTenureBarsProps) {
  if (!roles.length) {
    return (
      <section className={`team-tenure-bars ${className}`.trim()} aria-label={title}>
        <div className="team-tenure-bars__shell team-tenure-bars__empty">No team roles are listed.</div>
      </section>
    );
  }

  const sorted = [...roles].sort((a, b) => a.joinedYear - b.joinedYear);
  const firstYear = Math.min(...sorted.map((entry) => entry.joinedYear));
  const range = Math.max(1, currentYear - firstYear);
  const totalYears = sorted.reduce((sum, entry) => sum + yearCount(entry.joinedYear, currentYear), 0);
  const middleYear = firstYear + Math.round(range / 2);

  return (
    <section className={`team-tenure-bars ${className}`.trim()} aria-label={title}>
      <div className="team-tenure-bars__shell">
        <header className="team-tenure-bars__head">
          <div className="team-tenure-bars__heading">
            <p>Team tenure</p>
            <h2>{title}</h2>
          </div>
          <output className="team-tenure-bars__total" aria-label={`${totalYears} years across the team`}>
            <strong>{totalYears}</strong>
            <span>years together</span>
          </output>
        </header>

        <ol className="team-tenure-bars__list">
          {sorted.map((entry, index) => {
            const years = yearCount(entry.joinedYear, currentYear);
            const left = ((entry.joinedYear - firstYear) / range) * 100;
            const width = Math.max(4, ((currentYear - entry.joinedYear) / range) * 100);
            return (
              <li className="team-tenure-bars__row" key={entry.role}>
                <div className="team-tenure-bars__row-head">
                  <span className="team-tenure-bars__role">{entry.role}</span>
                  <span className="team-tenure-bars__years">{years} years</span>
                </div>
                <div className="team-tenure-bars__track" aria-hidden="true">
                  <span
                    className="team-tenure-bars__bar"
                    style={{ left: `${left}%`, width: `${width}%`, animationDelay: `${index * 130}ms` }}
                  >
                    <span className="team-tenure-bars__start">{entry.joinedYear}</span>
                    <span className="team-tenure-bars__now">{currentYear}</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="team-tenure-bars__axis" aria-hidden="true">
          <span>{firstYear}</span>
          <span>{middleYear}</span>
          <span>{currentYear}</span>
        </div>
      </div>
    </section>
  );
}
