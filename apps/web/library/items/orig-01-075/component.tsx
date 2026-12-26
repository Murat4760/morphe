"use client";

import { useId, useState, type FormEvent } from "react";

import "./sentence-booking-form.css";

export type SentenceBooking = {
  party: string;
  day: string;
  time: string;
  area: string;
};

type SentenceBookingFormProps = {
  partySizes?: string[];
  days?: string[];
  areas?: Array<{ value: string; label: string }>;
  value?: SentenceBooking;
  defaultValue?: Partial<SentenceBooking>;
  onChange?: (booking: SentenceBooking) => void;
  onSubmit?: (booking: SentenceBooking) => void;
  className?: string;
};

const fallbackBooking: SentenceBooking = {
  party: "2",
  day: "Friday",
  time: "20:00",
  area: "inside",
};

const fallbackPartySizes = ["1", "2", "3", "4", "5", "6"];
const fallbackDays = ["Thursday", "Friday", "Saturday", "Sunday"];
const fallbackAreas = [
  { value: "inside", label: "inside" },
  { value: "outside", label: "outside" },
];

function widthFor(text: string) {
  return `${Math.max(5, Array.from(text).length + 3)}ch`;
}

export default function SentenceBookingForm({
  partySizes = fallbackPartySizes,
  days = fallbackDays,
  areas = fallbackAreas,
  value,
  defaultValue,
  onChange,
  onSubmit,
  className = "",
}: SentenceBookingFormProps) {
  const baseId = useId();
  const [innerBooking, setInnerBooking] = useState<SentenceBooking>(() => ({
    ...fallbackBooking,
    ...defaultValue,
  }));
  const [sent, setSent] = useState(false);
  const booking = value ?? innerBooking;
  const areaLabel = areas.find((area) => area.value === booking.area)?.label ?? booking.area;
  const sentence = `table for ${booking.party} on ${booking.day} at ${booking.time}, ${areaLabel}`;

  const update = (key: keyof SentenceBooking, next: string) => {
    const nextBooking = { ...booking, [key]: next };
    if (!value) setInnerBooking(nextBooking);
    setSent(false);
    onChange?.(nextBooking);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
    onSubmit?.(booking);
  };

  return (
    <section className={`sbf ${className}`.trim()} aria-label="Booking form">
      <form className="sbf-card" onSubmit={submit}>
        <p className="sbf-sentence">
          <span>Table for</span>{" "}
          <span className="sbf-part">
            <label className="sbf-sr-only" htmlFor={`${baseId}-party`}>Party size</label>
            <select
              id={`${baseId}-party`}
              className="sbf-control"
              name="party-size"
              value={booking.party}
              style={{ width: widthFor(booking.party) }}
              onChange={(event) => update("party", event.target.value)}
            >
              {partySizes.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </span>{" "}
          <span>on</span>{" "}
          <span className="sbf-part">
            <label className="sbf-sr-only" htmlFor={`${baseId}-day`}>Day</label>
            <select
              id={`${baseId}-day`}
              className="sbf-control"
              name="booking-day"
              value={booking.day}
              style={{ width: widthFor(booking.day) }}
              onChange={(event) => update("day", event.target.value)}
            >
              {days.map((day) => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </span>{" "}
          <span>at</span>{" "}
          <span className="sbf-part">
            <label className="sbf-sr-only" htmlFor={`${baseId}-time`}>Arrival time</label>
            <input
              id={`${baseId}-time`}
              className="sbf-control sbf-time"
              type="time"
              name="arrival-time"
              autoComplete="off"
              min="12:00"
              max="22:00"
              step={900}
              value={booking.time}
              onChange={(event) => update("time", event.target.value)}
            />
          </span>
          <span>,</span>{" "}
          <span className="sbf-part">
            <label className="sbf-sr-only" htmlFor={`${baseId}-area`}>Seating area</label>
            <select
              id={`${baseId}-area`}
              className="sbf-control"
              name="seating-area"
              value={booking.area}
              style={{ width: widthFor(areaLabel) }}
              onChange={(event) => update("area", event.target.value)}
            >
              {areas.map((area) => (
                <option key={area.value} value={area.value}>{area.label}</option>
              ))}
            </select>
          </span>
          <span>.</span>
        </p>

        <button className="sbf-button" type="submit">
          Book {sentence}
        </button>
        {sent && (
          <p className="sbf-note" role="status">
            Details are ready to send.
          </p>
        )}
      </form>
    </section>
  );
}
