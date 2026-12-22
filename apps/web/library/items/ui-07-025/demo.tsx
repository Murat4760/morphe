"use client";

import { useState } from "react";
import { Footer1 } from "./component";

const initialNote = "One short note when the menu changes.";

function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="footer-mark">
      <rect width="32" height="32" rx="8" fill="#14181a" />
      <circle cx="16" cy="12" r="5" fill="#f2c200" />
      <rect x="10" y="19" width="12" height="3" rx="1.5" fill="#eef0ec" />
    </svg>
  );
}

export default function Demo() {
  const [note, setNote] = useState(initialNote);

  return (
    <div className="footer-signup-demo @container flex h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .footer-signup-demo {
          align-items: flex-start;
          justify-content: center;
        }
        .footer-signup-demo > footer {
          width: 100%;
          padding: 2cqw 3cqw 0 !important;
        }
        .footer-signup-demo > footer > div {
          width: 100%;
          max-width: none !important;
          padding: 2.2cqw !important;
          border-radius: 1.8cqw !important;
          box-shadow: none !important;
        }
        .footer-signup-demo > footer > div > div:first-child {
          display: flex !important;
          flex-direction: row !important;
          gap: 3cqw !important;
        }
        .footer-signup-demo > footer > div > div:first-child > div:first-child {
          width: 48%;
          flex: none;
          display: flex !important;
          flex-direction: column !important;
          gap: 1.4cqw !important;
        }
        .footer-signup-demo > footer > div > div:first-child > div:first-child > * {
          margin: 0 !important;
        }
        .footer-signup-demo footer .space-y-4 {
          display: flex !important;
          flex-direction: column !important;
          gap: 1cqw !important;
        }
        .footer-signup-demo footer .space-y-4 > * {
          margin: 0 !important;
        }
        .footer-signup-demo .footer-mark {
          width: 4.4cqw;
          height: 4.4cqw;
        }
        .footer-signup-demo footer .text-primary + span {
          font-size: 3.9cqw !important;
          line-height: 1.1 !important;
        }
        .footer-signup-demo footer h3 {
          margin: 0 !important;
          font-size: 3.5cqw !important;
          line-height: 1.15 !important;
        }
        .footer-signup-demo footer label {
          margin-bottom: 0.7cqw !important;
          font-size: 2.9cqw !important;
          line-height: 1.1 !important;
        }
        .footer-signup-demo footer form {
          max-width: none !important;
        }
        .footer-signup-demo input[data-slot="input"] {
          height: 7cqw !important;
          min-height: 7cqw !important;
          padding: 0 13cqw 0 1.8cqw !important;
          border-radius: 1.1cqw !important;
          font-size: 2.9cqw !important;
          line-height: 1 !important;
        }
        .footer-signup-demo button[data-slot="button"] {
          right: 0.8cqw !important;
          height: 5.4cqw !important;
          min-height: 5.4cqw !important;
          padding: 0 1.8cqw !important;
          border-radius: 0.9cqw !important;
          font-size: 2.7cqw !important;
          line-height: 1 !important;
        }
        .footer-signup-demo footer form + p,
        .footer-signup-demo footer div:has(> form) + p {
          max-width: none !important;
          margin-top: 0 !important;
          font-size: 2.55cqw !important;
          line-height: 1.2 !important;
        }
        .footer-signup-demo > footer > div > div:first-child > div:last-child {
          flex: 1;
          display: grid !important;
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          gap: 2cqw !important;
        }
        .footer-signup-demo footer h4 {
          margin: 0 !important;
          font-size: 3.1cqw !important;
          line-height: 1.15 !important;
        }
        .footer-signup-demo > footer > div > div:first-child > div:last-child > div {
          display: flex !important;
          flex-direction: column !important;
          gap: 0.9cqw !important;
        }
        .footer-signup-demo > footer > div > div:first-child > div:last-child > div > * {
          margin: 0 !important;
        }
        .footer-signup-demo footer ul {
          display: grid !important;
          gap: 0.6cqw !important;
          margin: 0 !important;
        }
        .footer-signup-demo footer li {
          margin: 0 !important;
        }
        .footer-signup-demo footer li a {
          display: block;
          font-size: 2.75cqw !important;
          line-height: 1.15 !important;
        }
        .footer-signup-demo > footer > div > div:last-child {
          margin-top: 1.6cqw !important;
          padding-top: 1.1cqw !important;
        }
        .footer-signup-demo > footer > div > div:last-child p {
          font-size: 2.45cqw !important;
          line-height: 1.1 !important;
        }
      `}</style>
      <Footer1
        logo={<Mark />}
        brandName="Restaurant"
        newsletterTitle="Menu letters"
        newsletterDescription={note}
        newsletterLabel="Email address"
        newsletterPlaceholder="you@example.com…"
        newsletterButtonText="Join"
        onNewsletterSubmit={() => setNote("Thanks. No email leaves this preview.")}
        linkGroups={[
          {
            title: "Visit",
            links: [
              { label: "Menu", href: "#menu" },
              { label: "Hours", href: "#hours" },
            ],
          },
          {
            title: "Table",
            links: [
              { label: "Allergies", href: "#allergies" },
              { label: "Events", href: "#events" },
            ],
          },
        ]}
        copyright="© 2026 Restaurant"
      />
      <p className="sr-only" aria-live="polite">{note}</p>
    </div>
  );
}
