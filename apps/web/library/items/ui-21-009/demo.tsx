"use client";

import { useState } from "react";
import HoldToConfirm from "./component";

const initialDraft = {
  name: "Ayla Demir",
  phone: "000 000 0000",
  date: "2026-01-17",
};

export default function Demo() {
  const [draft, setDraft] = useState(initialDraft);
  const [cleared, setCleared] = useState(false);

  return (
    <div className="@container flex h-full w-full justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .hold-demo {
          width: 88cqw;
          height: fit-content;
          margin-top: 3.5cqw;
          padding: 3cqw;
          display: grid;
          gap: 1.8cqw;
        }
        .hold-head {
          display: flex;
          align-items: start;
          justify-content: space-between;
          gap: 2cqw;
        }
        .hold-kicker {
          color: var(--color-steel);
          font-size: 2.8cqw;
          font-weight: 700;
          line-height: 1.1;
        }
        .hold-title {
          margin-top: 0.4cqw;
          font-size: 5cqw;
          font-weight: 750;
          line-height: 1;
          letter-spacing: -0.02em;
        }
        .hold-status {
          max-width: 30cqw;
          color: var(--color-steel);
          font-size: 2.8cqw;
          line-height: 1.15;
          text-align: right;
        }
        .hold-form {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.6cqw;
        }
        .hold-field {
          display: grid;
          gap: 0.6cqw;
        }
        .hold-field label {
          color: var(--color-steel);
          font-size: 2.8cqw;
          font-weight: 650;
          line-height: 1;
        }
        .hold-field input {
          width: 100%;
          height: 5.9cqw;
          min-height: 34px;
          padding: 0 1.5cqw;
          border: 1px solid var(--color-rail);
          border-radius: 1.4cqw;
          background: var(--color-white);
          color: var(--color-ink);
          font-size: 3.2cqw;
          line-height: 1;
        }
        .hold-note {
          min-height: 5.9cqw;
          display: flex;
          align-items: center;
          padding: 0 1.5cqw;
          border: 1px dashed var(--color-rail);
          border-radius: 1.4cqw;
          color: var(--color-steel);
          font-size: 2.9cqw;
          line-height: 1.1;
        }
        .hold-action {
          display: flex;
          justify-content: center;
          padding-top: 0.4cqw;
        }
        .hold-action .fd-hold-btn {
          min-width: max(176px, 54cqw);
          height: max(44px, 11cqw);
          padding-right: 4cqw;
          padding-left: 4cqw;
          font-size: max(15px, 3.7cqw);
        }
        .hold-action .fd-hold-face {
          gap: 1.7cqw;
        }
        .hold-action .fd-hold-icon,
        .hold-action .fd-hold-check {
          width: max(18px, 4.2cqw);
          height: max(18px, 4.2cqw);
        }
        @container (max-width: 320px) {
          .hold-demo {
            margin-top: 2cqw;
            padding: 2.2cqw;
            gap: 1.2cqw;
          }
          .hold-form {
            gap: 1.2cqw;
          }
          .hold-field {
            gap: 0.4cqw;
          }
          .hold-field input {
            min-height: 24px;
          }
          .hold-note {
            min-height: 4.5cqw;
          }
          .hold-action {
            padding-top: 0;
          }
          .hold-action .fd-hold-btn {
            min-width: max(150px, 54cqw);
            height: max(32px, 11cqw);
            font-size: max(12px, 3.7cqw);
          }
          .hold-action .fd-hold-icon,
          .hold-action .fd-hold-check {
            width: max(16px, 4.2cqw);
            height: max(16px, 4.2cqw);
          }
        }
      `}</style>
      <section className="hold-demo shelf" aria-labelledby="hold-title">
        <div className="hold-head">
          <div>
            <p className="hold-kicker">Tonight</p>
            <h2 className="hold-title" id="hold-title">Booking draft</h2>
          </div>
          <p className="hold-status" aria-live="polite">
            {cleared ? "Draft cleared" : "Table for two · 19:30"}
          </p>
        </div>
        <div className="hold-form">
          <div className="hold-field">
            <label htmlFor="draft-name">Name</label>
            <input
              autoComplete="name"
              id="draft-name"
              name="name"
              onChange={(event) => {
                setCleared(false);
                setDraft((current) => ({ ...current, name: event.target.value }));
              }}
              type="text"
              value={draft.name}
            />
          </div>
          <div className="hold-field">
            <label htmlFor="draft-phone">Phone</label>
            <input
              autoComplete="tel"
              id="draft-phone"
              inputMode="tel"
              name="phone"
              onChange={(event) => {
                setCleared(false);
                setDraft((current) => ({ ...current, phone: event.target.value }));
              }}
              type="tel"
              value={draft.phone}
            />
          </div>
          <div className="hold-field">
            <label htmlFor="draft-date">Date</label>
            <input
              id="draft-date"
              name="date"
              onChange={(event) => {
                setCleared(false);
                setDraft((current) => ({ ...current, date: event.target.value }));
              }}
              type="date"
              value={draft.date}
            />
          </div>
          <p className="hold-note">Allergies: none noted</p>
        </div>
        <div className="hold-action">
          <HoldToConfirm
            autoDemo
            duration={2200}
            label="Hold to clear draft"
            holdingLabel="Keep holding…"
            doneLabel="Draft cleared"
            onConfirm={() => {
              setDraft({ name: "", phone: "", date: "" });
              setCleared(true);
            }}
            resetAfter={1600}
            size="lg"
            tone="neutral"
          />
        </div>
      </section>
    </div>
  );
}
