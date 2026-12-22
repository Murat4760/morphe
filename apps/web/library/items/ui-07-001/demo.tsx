"use client";

import { useState } from "react";
import { MdPhoneInTalk } from "react-icons/md";
import { Contact2 } from "./component";

export default function Demo() {
  const [sent, setSent] = useState(false);

  return (
    <div className="enquiry-demo h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .enquiry-demo {
          container-type: inline-size;
        }
        .enquiry-frame {
          padding: 3cqw 2cqw 0;
        }
        .enquiry-demo section {
          padding-block: 0 !important;
          background: transparent !important;
        }
        .enquiry-demo section > div {
          width: 100% !important;
          max-width: none !important;
          padding-inline: 0 !important;
        }
        .enquiry-demo section > div > div:first-child {
          width: 100% !important;
          max-width: none !important;
          margin: 0 0 0.8cqw !important;
          flex-direction: row !important;
          align-items: flex-end !important;
          justify-content: space-between !important;
          gap: 2cqw !important;
          text-align: left !important;
        }
        .enquiry-demo h2 {
          margin: 0 !important;
          font-size: 5cqw !important;
          line-height: 1.05 !important;
          letter-spacing: -0.02em !important;
        }
        .enquiry-demo ul {
          margin: 0 0 0.1cqw !important;
          font-size: 3.2cqw !important;
          line-height: 1.1 !important;
          gap: 1cqw !important;
        }
        .enquiry-demo ul svg {
          width: 3cqw !important;
          height: 3cqw !important;
        }
        .enquiry-demo section > div > div:last-child {
          width: 100% !important;
          max-width: none !important;
        }
        .enquiry-demo [data-slot="card"] {
          gap: 0 !important;
          padding-block: 1.2cqw !important;
          border-radius: 2cqw !important;
        }
        .enquiry-demo [data-slot="card-content"] {
          padding: 0 1.6cqw !important;
        }
        .enquiry-demo form {
          display: grid !important;
          grid-template-columns: 24% 1fr;
          gap: 0.7cqw 1.2cqw !important;
          align-items: center;
        }
        .enquiry-demo form > * + * {
          margin-top: 0 !important;
        }
        .enquiry-demo form > div {
          display: contents;
        }
        .enquiry-demo form label {
          font-size: 3.5cqw !important;
          line-height: 1.1 !important;
        }
        .enquiry-demo form input,
        .enquiry-demo form select {
          height: 7cqw !important;
          min-height: 0 !important;
          padding-top: 0 !important;
          padding-bottom: 0 !important;
          font-size: 4cqw !important;
          line-height: 1.1 !important;
        }
        .enquiry-demo form input {
          padding-left: 8cqw !important;
          padding-right: 1.4cqw !important;
        }
        .enquiry-demo form select {
          padding-inline: 1.4cqw !important;
        }
        .enquiry-demo form .relative svg {
          left: 2.2cqw !important;
          width: 3.7cqw !important;
          height: 3.7cqw !important;
        }
        .enquiry-demo form textarea {
          height: 9cqw !important;
          min-height: 0 !important;
          padding: 1cqw 1.4cqw !important;
          font-size: 4cqw !important;
          line-height: 1.2 !important;
          resize: none !important;
        }
        .enquiry-demo form > div:nth-child(4) > label {
          align-self: start;
          padding-top: 1cqw;
        }
        .enquiry-demo form > button {
          grid-column: 1 / -1;
          height: 7.4cqw !important;
          min-height: 0 !important;
          margin-top: 0.1cqw !important;
          font-size: 4.2cqw !important;
          line-height: 1 !important;
        }
        .enquiry-demo form > div:nth-child(1) > label { grid-row: 1; grid-column: 1; }
        .enquiry-demo form > div:nth-child(1) > select { grid-row: 1; grid-column: 2; }
        .enquiry-demo form > div:nth-child(1) > .field-error { grid-row: 1; }
        .enquiry-demo form > div:nth-child(2) > label { grid-row: 2; grid-column: 1; }
        .enquiry-demo form > div:nth-child(2) > .relative { grid-row: 2; grid-column: 2; }
        .enquiry-demo form > div:nth-child(2) > .field-error { grid-row: 2; }
        .enquiry-demo form > div:nth-child(3) > label { grid-row: 3; grid-column: 1; }
        .enquiry-demo form > div:nth-child(3) > .relative { grid-row: 3; grid-column: 2; }
        .enquiry-demo form > div:nth-child(3) > .field-error { grid-row: 3; }
        .enquiry-demo form > div:nth-child(4) > label { grid-row: 4; grid-column: 1; }
        .enquiry-demo form > div:nth-child(4) > textarea { grid-row: 4; grid-column: 2; }
        .enquiry-demo form > div:nth-child(4) > .field-error { grid-row: 4; }
        .enquiry-demo form > button { grid-row: 5; }
        .enquiry-demo form > div:has(> .field-error) select {
          color: transparent;
        }
        .enquiry-demo form > div:has(> .field-error) input::placeholder,
        .enquiry-demo form > div:has(> .field-error) textarea::placeholder {
          color: transparent;
        }
        .enquiry-demo .field-error {
          grid-column: 2;
          z-index: 2;
          align-self: center;
          justify-self: end;
          width: max-content;
          max-width: 72%;
          min-width: 0;
          margin: 0 0.8cqw 0 0 !important;
          padding: 1px 6px;
          border-radius: 999px;
          background: rgb(20 24 26 / 0.92);
          color: var(--color-paper);
          font-size: clamp(8px, 2.9cqw, 14px) !important;
          line-height: 1.15 !important;
          text-align: right;
          pointer-events: none;
        }
      `}</style>
      <div className="enquiry-frame">
        <Contact2
          heading="Catering enquiries"
          description=""
          contactMethods={[
            {
              id: "phone",
              icon: <MdPhoneInTalk className="h-4 w-4" />,
              label: "020 7946 0100",
            },
          ]}
          form={{
            topics: [
              { value: "catering", label: "Catering" },
              { value: "private-dining", label: "Private dining" },
              { value: "birthday", label: "Birthday table" },
              { value: "allergies", label: "Allergies" },
            ],
            submitButtonText: sent ? "Message sent" : "Send enquiry",
            onSubmit: (event) => {
              event.currentTarget.reset();
              setSent(true);
            },
          }}
        />
      </div>
    </div>
  );
}
