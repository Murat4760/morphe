"use client";

import { useMemo, useState, type CSSProperties } from "react";
import "./group-preorder-grid.css";

export type PreOrderCourse = {
  id: string;
  label: string;
  options: string[];
};

export type PreOrderGuest = {
  id: string;
  name: string;
};

export type PreOrderSelections = Record<string, Record<string, string | undefined>>;

export type GroupPreOrderGridProps = {
  guests: PreOrderGuest[];
  courses: PreOrderCourse[];
  value?: PreOrderSelections;
  defaultValue?: PreOrderSelections;
  onChange?: (guestId: string, courseId: string, dish: string) => void;
  title?: string;
};

function selectedDish(selections: PreOrderSelections, guestId: string, courseId: string) {
  return selections[guestId]?.[courseId] ?? "";
}

function RollingCount({ value }: { value: number }) {
  return (
    <span className="gog-roll" aria-hidden="true">
      <span key={value}>{value}</span>
    </span>
  );
}

export default function GroupPreOrderGrid({
  guests,
  courses,
  value,
  defaultValue,
  onChange,
  title = "Group pre-order",
}: GroupPreOrderGridProps) {
  const [internalValue, setInternalValue] = useState<PreOrderSelections>(defaultValue ?? {});
  const [guestIndex, setGuestIndex] = useState(0);
  const selections = value ?? internalValue;

  const choose = (guestId: string, courseId: string, dish: string) => {
    if (value === undefined) {
      setInternalValue((current) => ({
        ...current,
        [guestId]: { ...current[guestId], [courseId]: dish || undefined },
      }));
    }
    onChange?.(guestId, courseId, dish);
  };

  const missing = useMemo(
    () =>
      guests.reduce(
        (count, guest) => count + courses.filter((course) => !selectedDish(selections, guest.id, course.id)).length,
        0,
      ),
    [courses, guests, selections],
  );

  const tally = useMemo(() => {
    const counts = new Map<string, number>();
    for (const course of courses) {
      for (const option of course.options) counts.set(option, counts.get(option) ?? 0);
    }
    for (const guest of guests) {
      for (const course of courses) {
        const dish = selectedDish(selections, guest.id, course.id);
        if (dish) counts.set(dish, (counts.get(dish) ?? 0) + 1);
      }
    }
    return [...counts.entries()].filter(([, count]) => count > 0);
  }, [courses, guests, selections]);

  const currentIndex = guests.length ? Math.min(guestIndex, guests.length - 1) : 0;
  const currentGuest = guests[currentIndex];
  const gridStyle = { "--gog-courses": String(Math.max(1, courses.length)) } as CSSProperties;

  const renderSelect = (guest: PreOrderGuest, course: PreOrderCourse, compact = false) => {
    const id = `gog-${guest.id}-${course.id}${compact ? "-compact" : ""}`;
    return (
      <select
        id={id}
        name={id}
        autoComplete="off"
        aria-label={`${guest.name}, ${course.label}`}
        value={selectedDish(selections, guest.id, course.id)}
        onChange={(event) => choose(guest.id, course.id, event.target.value)}
      >
        <option value="">Choose</option>
        {course.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  };

  return (
    <section className="gog" aria-label={title} style={gridStyle}>
      <div className="gog-card">
        <div className="gog-top">
          <div className="min-w-0">
            <p className="gog-kicker">Kitchen copy</p>
            <h2 className="gog-title">{title}</h2>
          </div>
          <p className="gog-missing" role="status">
            {missing} choice{missing === 1 ? "" : "s"} missing
          </p>
        </div>

        <div className="gog-wide" role="grid" aria-label="Guests by courses">
          <div className="gog-grid-row" role="row">
            <div className="gog-cell gog-corner" role="columnheader">
              Guest
            </div>
            {courses.map((course) => (
              <div className="gog-cell gog-course" role="columnheader" key={course.id}>
                {course.label}
              </div>
            ))}
          </div>
          {guests.map((guest) => (
            <div className="gog-grid-row" role="row" key={guest.id}>
              <div className="gog-cell gog-guest" role="rowheader">
                {guest.name}
              </div>
              {courses.map((course) => (
                <div className="gog-cell gog-pick" role="gridcell" key={course.id} data-empty={!selectedDish(selections, guest.id, course.id)}>
                  {renderSelect(guest, course)}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="gog-narrow">
          {currentGuest && (
            <>
              <div className="gog-guestbar">
                <button type="button" aria-label="Previous guest" onClick={() => setGuestIndex((currentIndex - 1 + guests.length) % guests.length)}>
                  ←
                </button>
                <h3>{currentGuest.name}</h3>
                <button type="button" aria-label="Next guest" onClick={() => setGuestIndex((currentIndex + 1) % guests.length)}>
                  →
                </button>
              </div>
              <div className="gog-narrow-rows">
                {courses.map((course) => (
                  <label className="gog-narrow-row" key={course.id} htmlFor={`gog-${currentGuest.id}-${course.id}-compact`}>
                    <span>{course.label}</span>
                    {renderSelect(currentGuest, course, true)}
                  </label>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="gog-foot">
          <div>
            <h3 className="gog-tally-title">Kitchen tally</h3>
            <p className="gog-note">Counts update as cells are filled.</p>
          </div>
          <ul className="gog-tally" aria-label="Dish totals">
            {tally.length ? (
              tally.map(([dish, count]) => (
                <li key={dish}>
                  <span className="gog-dish">{dish}</span>
                  <RollingCount value={count} />
                  <span className="sr-only">{count}</span>
                </li>
              ))
            ) : (
              <li className="gog-tally-empty">No dishes chosen</li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
