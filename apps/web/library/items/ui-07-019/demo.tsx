"use client";

import { useState } from "react";
import Hero18 from "./component";

export default function Demo() {
  const [message, setMessage] = useState("Kitchen 12:00–22:30 · 000 000 0000");

  return (
    <div className="@container relative h-full w-full overflow-hidden bg-black text-white">
      <style>{`
        .hero-booking section,
        .hero-booking section > div {
          min-height: 100% !important;
          height: 100% !important;
        }
        .hero-booking section > div {
          padding: 2.2cqw 3cqw 0 !important;
        }
        .hero-booking img {
          object-position: center 42% !important;
        }
        .hero-booking nav {
          height: 5.8cqw !important;
          max-width: none !important;
        }
        .hero-booking nav > a:first-child {
          min-height: 5.8cqw !important;
          gap: 1.1cqw !important;
        }
        .hero-booking nav > a:first-child svg {
          width: 4.4cqw !important;
          height: 4.4cqw !important;
        }
        .hero-booking nav > a:first-child span {
          font-size: 3.5cqw !important;
        }
        .hero-booking nav > div {
          gap: 3.4cqw !important;
        }
        .hero-booking nav > div a {
          min-height: 5.8cqw !important;
          font-size: 2.8cqw !important;
        }
        .hero-booking nav > a:last-child {
          min-height: 5.2cqw !important;
          padding-inline: 2.6cqw !important;
          font-size: 2.8cqw !important;
        }
        .hero-booking nav + div {
          justify-content: flex-start !important;
          max-width: none !important;
          padding-top: 3.2cqw !important;
          padding-bottom: 0 !important;
        }
        .hero-booking h1 {
          max-width: 76cqw !important;
          font-size: 6cqw !important;
          line-height: 0.97 !important;
        }
        .hero-booking h1 + p {
          width: 86cqw !important;
          max-width: none !important;
          margin-top: 5cqw !important;
          font-size: 3.1cqw !important;
          line-height: 1.28 !important;
        }
        .hero-booking form {
          width: 88cqw !important;
          max-width: none !important;
          height: 9.2cqw !important;
          margin-top: 1.2cqw !important;
          padding: 0.7cqw 0.8cqw !important;
          gap: 0.8cqw !important;
        }
        .hero-booking form svg {
          display: none !important;
        }
        .hero-booking form label {
          padding-inline: 1.3cqw !important;
        }
        .hero-booking form label > span {
          font-size: 2.1cqw !important;
          line-height: 1 !important;
          letter-spacing: 0.06em !important;
        }
        .hero-booking form input,
        .hero-booking form select {
          margin-top: 0.4cqw !important;
          font-size: 3cqw !important;
          line-height: 1 !important;
        }
        .hero-booking form input::-webkit-calendar-picker-indicator {
          width: 2.6cqw;
          height: 2.6cqw;
          margin: 0;
        }
        .hero-booking form > span {
          height: 5.5cqw !important;
        }
        .hero-booking form button {
          min-height: 7.6cqw !important;
          padding-inline: 3cqw !important;
          font-size: 3cqw !important;
        }
        .hero-status {
          position: absolute;
          left: 50%;
          top: 48.5cqw;
          z-index: 30;
          width: 88cqw;
          transform: translateX(-50%);
          color: rgb(255 255 255 / 0.82);
          font-size: 2.7cqw;
          line-height: 1.15;
          text-align: center;
          text-shadow: 0 1px 8px rgb(0 0 0 / 0.65);
        }
        @container (max-width: 420px) {
          .hero-booking nav > div {
            display: none !important;
          }
        }
      `}</style>
      <div className="hero-booking h-full w-full">
        <Hero18
          backgroundImage="/library/samples/06.webp"
          brandName="Dining room"
          ctaHref="#booking"
          ctaLabel="Book"
          dateLabel="Date"
          description="Seasonal plates and warm bread beside the open kitchen."
          formAction="#booking"
          guestsLabel="Guests"
          headingHighlight="hearth"
          headingMiddle="the"
          headingPrefix="Dinner around"
          initialDate="2026-01-17"
          navLinks={[
            { label: "Menu", href: "#menu" },
            { label: "Hours", href: "#hours" },
            { label: "Find us", href: "#find-us" },
          ]}
          onQuickBook={({ date, guests }) => {
            setMessage(`Request received for ${guests} guests · ${date}`);
          }}
          submitLabel="Check"
        />
      </div>
      <p className="hero-status" aria-live="polite">{message}</p>
    </div>
  );
}
