"use client";

import { useId } from "react";

import "./rsvp-counter.css";

export type RsvpStatus = "coming" | "not-coming" | "no-answer";

export type RsvpGuest = {
  id: string;
  label: string;
  status: RsvpStatus;
  plusOne: boolean;
};

type RsvpCounterProps = {
  guests: RsvpGuest[];
  capacity?: number;
  deadline?: string;
  title?: string;
  className?: string;
  onStatusChange?: (guestId: string, status: RsvpStatus) => void;
  onPlusOneChange?: (guestId: string, plusOne: boolean) => void;
};

const statusOptions: Array<{ value: RsvpStatus; label: string }> = [
  { value: "coming", label: "Coming" },
  { value: "not-coming", label: "Not coming" },
  { value: "no-answer", label: "No answer" },
];

export function rsvpHeadcount(guests: RsvpGuest[]) {
  return guests.reduce((total, guest) => total + (guest.status === "coming" ? 1 + (guest.plusOne ? 1 : 0) : 0), 0);
}

export function rsvpAnsweredCount(guests: RsvpGuest[]) {
  return guests.filter((guest) => guest.status !== "no-answer").length;
}

function RollingNumber({ value, label }: { value: number; label: string }) {
  return (
    <span className="rsvp-metric">
      <span className="rsvp-number" aria-hidden="true">
        <span className="rsvp-number-value" key={value}>
          {value}
        </span>
      </span>
      <span className="rsvp-metric-label">{label}</span>
    </span>
  );
}

export default function RsvpCounter({
  guests,
  capacity = 12,
  deadline = "Friday at 18:00",
  title = "Private dinner replies",
  className = "",
  onStatusChange,
  onPlusOneChange,
}: RsvpCounterProps) {
  const uid = useId();
  const headcount = rsvpHeadcount(guests);
  const seats = Math.max(0, Math.round(capacity));
  const freeChairs = Math.max(0, seats - headcount);
  const answered = rsvpAnsweredCount(guests);
  const waiting = Math.max(0, guests.length - answered);
  const summary = `${headcount} in the headcount. ${freeChairs} chairs free. ${waiting} waiting for an answer. Replies by ${deadline}.`;

  return (
    <section className={`rsvp-counter ${className}`.trim()} aria-label={title}>
      <div className="rsvp-summary" role="status" aria-live="polite">
        <div className="rsvp-metrics" aria-hidden="true">
          <RollingNumber value={headcount} label="headcount" />
          <RollingNumber value={freeChairs} label="chairs free" />
        </div>
        <p className="rsvp-deadline">
          <strong>{waiting}</strong> waiting · replies by {deadline}
        </p>
        <span className="rsvp-sr-only">{summary}</span>
      </div>

      <div className="rsvp-list" aria-label="Guest replies">
        {guests.map((guest, index) => {
          const name = `${uid}-${guest.id || index}`;
          return (
            <fieldset className="rsvp-row" data-status={guest.status} key={guest.id || index}>
              <legend className="rsvp-sr-only">{guest.label} reply</legend>
              <div className="rsvp-row-head">
                <span className="rsvp-guest">{guest.label}</span>
                <label className="rsvp-plus">
                  <input
                    type="checkbox"
                    name={`${name}-plus`}
                    checked={guest.plusOne}
                    onChange={(event) => onPlusOneChange?.(guest.id, event.target.checked)}
                  />
                  <span>+1 guest</span>
                </label>
              </div>
              <div className="rsvp-choices">
                {statusOptions.map((option) => (
                  <label className="rsvp-choice" data-active={guest.status === option.value ? "true" : "false"} key={option.value}>
                    <input
                      type="radio"
                      name={`${name}-status`}
                      value={option.value}
                      checked={guest.status === option.value}
                      onChange={() => onStatusChange?.(guest.id, option.value)}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
