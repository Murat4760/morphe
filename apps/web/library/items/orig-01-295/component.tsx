"use client";

import { useId, useState } from "react";
import { formatVenueTime } from "./venue-time";
import "./venue-time.css";

export type VenueTimeZone = {
  label: string;
  timeZone: string;
};

type VenueTimeTranslatorProps = {
  title: string;
  instant: number;
  venue: VenueTimeZone;
  visitorZones: readonly VenueTimeZone[];
};

function Clock({ caption, zone, instant }: { caption: string; zone?: VenueTimeZone; instant: number }) {
  const formatted = zone ? formatVenueTime(instant, zone.timeZone) : null;

  return (
    <div className="venue-time-clock">
      <span className="venue-time-caption">{caption}</span>
      {zone && <strong className="venue-time-place">{zone.label}</strong>}
      {formatted ? (
        <time className="venue-time-stamp" dateTime={formatted.dateTime}>
          <span className="venue-time-value">{formatted.time}</span>
          <span>{formatted.day}</span>
          <span>{formatted.offset}</span>
        </time>
      ) : (
        <span className="venue-time-unavailable">{zone ? "Time unavailable" : "No time zones listed"}</span>
      )}
    </div>
  );
}

export default function VenueTimeTranslator({ title, instant, venue, visitorZones }: VenueTimeTranslatorProps) {
  const id = useId();
  const [selectedZone, setSelectedZone] = useState("");
  const visitor = visitorZones.find(({ timeZone }) => timeZone === selectedZone) ?? visitorZones[0];

  return (
    <section className="venue-time-frame" aria-labelledby={`${id}-title`}>
      <div className="venue-time-card">
        <header className="venue-time-header">
          <p className="venue-time-caption">Venue time translator</p>
          <h2 id={`${id}-title`}>{title}</h2>
        </header>
        <div className="venue-time-clocks">
          <Clock caption="At the venue" zone={venue} instant={instant} />
          <div className="venue-time-result" role="status" aria-atomic="true">
            <Clock caption="For you" zone={visitor} instant={instant} />
          </div>
        </div>
        {visitor && (
          <label className="venue-time-picker">
            <span>Your time zone</span>
            <select value={visitor.timeZone} onChange={(event) => setSelectedZone(event.currentTarget.value)}>
              {visitorZones.map(({ label, timeZone }) => <option key={timeZone} value={timeZone}>{label}</option>)}
            </select>
          </label>
        )}
      </div>
    </section>
  );
}
