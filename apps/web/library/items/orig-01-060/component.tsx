"use client";

import { useId, useRef, useState } from "react";
import "./nearest-free-times.css";

export type BookingTimeSlot = {
  time: string;
  available: boolean;
};

export type NearestFreeTimesNoticeProps = {
  slots?: BookingTimeSlot[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (time: string) => void;
  bookingLabel?: string;
  hoursLabel?: string;
  className?: string;
};

const fallbackSlots: BookingTimeSlot[] = [
  { time: "18:00", available: true },
  { time: "18:30", available: true },
  { time: "19:00", available: false },
  { time: "19:30", available: false },
  { time: "20:00", available: true },
  { time: "20:30", available: true },
];

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function minutesFor(time: string) {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function displayTime(time: string) {
  const minutes = minutesFor(time);
  if (minutes === null) return time;
  const date = new Date(2020, 0, 1, Math.floor(minutes / 60), minutes % 60);
  return timeFormatter.format(date);
}

function nearestFreeTimes(slots: BookingTimeSlot[], chosen: string, count = 2) {
  const chosenMinutes = minutesFor(chosen);
  if (chosenMinutes === null) return [];
  return slots
    .filter((slot) => slot.available && slot.time !== chosen)
    .map((slot) => ({ slot, minutes: minutesFor(slot.time) }))
    .filter((entry): entry is { slot: BookingTimeSlot; minutes: number } => entry.minutes !== null)
    .sort((a, b) => Math.abs(a.minutes - chosenMinutes) - Math.abs(b.minutes - chosenMinutes) || a.minutes - b.minutes)
    .slice(0, count)
    .map((entry) => entry.slot.time);
}

export default function NearestFreeTimesNotice({
  slots = fallbackSlots,
  value,
  defaultValue = "",
  onValueChange,
  bookingLabel = "Friday 9 January · two guests",
  hoursLabel = "Bookings until 22:00",
  className = "",
}: NearestFreeTimesNoticeProps) {
  const baseId = useId().replace(/:/g, "");
  const inputRef = useRef<HTMLInputElement>(null);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const controlled = value !== undefined;
  const currentValue = controlled ? value ?? "" : innerValue;
  const selectedSlot = slots.find((slot) => slot.time === currentValue);
  const full = Boolean(selectedSlot && !selectedSlot.available);
  const free = Boolean(selectedSlot?.available);
  const suggestions = full ? nearestFreeTimes(slots, currentValue) : [];
  const noticeId = `${baseId}-notice`;
  const hintId = `${baseId}-hint`;

  const setTime = (time: string) => {
    if (!controlled) setInnerValue(time);
    onValueChange?.(time);
  };

  const chooseTime = (time: string) => {
    setTime(time);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <section className={`nft ${className}`} aria-label="Nearest free booking times">
      <div className="nft-card" data-full={full ? "true" : "false"}>
        <div className="nft-head">
          <p className="nft-booking">{bookingLabel}</p>
          <p className="nft-hours">{hoursLabel}</p>
        </div>

        <div className="nft-field">
          <label className="nft-label" htmlFor={`${baseId}-time`}>
            Time
          </label>
          <input
            aria-describedby={full ? `${hintId} ${noticeId}` : hintId}
            aria-invalid={full ? "true" : undefined}
            autoComplete="off"
            className="nft-input"
            id={`${baseId}-time`}
            inputMode="numeric"
            name="booking-time"
            onChange={(changeEvent) => setTime(changeEvent.target.value)}
            ref={inputRef}
            spellCheck={false}
            step={900}
            type="time"
            value={currentValue}
          />
          <p className="nft-hint" id={hintId} role="status">
            {free ? `${displayTime(currentValue)} is free for this table.` : "Choose a time for the table."}
          </p>
        </div>

        <div aria-hidden={full ? undefined : true} className="nft-notice-region" data-open={full ? "true" : "false"} inert={!full}>
          <div className="nft-notice-clip">
            <div className="nft-notice" id={noticeId} role="status">
              <p className="nft-message">
                <strong>{displayTime(currentValue)} is full.</strong>
                <span>Nearest free times</span>
              </p>
              {suggestions.length ? (
                <div className="nft-actions" aria-label="Nearest free times">
                  {suggestions.map((time) => (
                    <button className="nft-chip" key={time} onClick={() => chooseTime(time)} type="button">
                      {displayTime(time)}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="nft-none">No free times are left that evening.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
