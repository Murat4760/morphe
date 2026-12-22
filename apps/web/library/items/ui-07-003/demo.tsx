"use client";

import { FaEnvelope, FaMapMarkerAlt, FaPhone } from "react-icons/fa";
import { Contact5 } from "./component";

export default function Demo() {
  return (
    <div className="contact-demo @container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .contact-demo > section {
          height: 100%;
          padding-block: 2.5cqw !important;
        }
        .contact-demo > section > div {
          width: 94cqw;
          max-width: none;
          padding-inline: 0;
        }
        .contact-demo > section > div > div:first-child {
          margin-bottom: 2.2cqw;
        }
        .contact-demo > section > div > div:first-child > * + * {
          margin-top: 0.8cqw;
        }
        .contact-demo [data-slot="badge"] {
          height: auto;
          padding: 0.7cqw 1.5cqw;
          font-size: 2.7cqw;
          line-height: 1.2;
        }
        .contact-demo h2 {
          font-size: 5.5cqw !important;
          line-height: 1.05 !important;
        }
        .contact-demo > section > div > div:nth-child(2) {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .contact-demo > section > div > div:nth-child(2) > div {
          padding: 2.1cqw 1.2cqw !important;
        }
        .contact-demo > section > div > div:nth-child(2) > div > div:first-child {
          margin-bottom: 1.1cqw;
          border-radius: 1.5cqw;
          padding: 1.1cqw;
        }
        .contact-demo > section > div > div:nth-child(2) svg {
          width: 4cqw;
          height: 4cqw;
        }
        .contact-demo h3 {
          margin-bottom: 0.7cqw;
          font-size: 3.8cqw !important;
          line-height: 1.15 !important;
        }
        .contact-demo h3 + p {
          margin-bottom: 0.9cqw;
          font-size: 3.2cqw !important;
          line-height: 1.25 !important;
        }
        .contact-demo h3 + p + p {
          font-size: 3.2cqw !important;
          line-height: 1.25 !important;
          overflow-wrap: anywhere;
        }
        .contact-demo h3 + p + a {
          font-size: 2.7cqw !important;
          line-height: 1.25 !important;
          white-space: nowrap;
        }
      `}</style>
      <Contact5
        badge="Visit us"
        heading="Talk to us"
        contactMethods={[
          {
            id: "phone",
            icon: FaPhone,
            title: "Phone",
            description: "Bookings 12:00 to 22:00",
            details: "020 7946 0100",
            href: "tel:+442079460100",
          },
          {
            id: "address",
            icon: FaMapMarkerAlt,
            title: "Address",
            description: "Two minutes from the market",
            details: "12 High Street",
            href: "https://example.com/map",
          },
          {
            id: "email",
            icon: FaEnvelope,
            title: "Email",
            description: "Private dining and events",
            details: "hello@example.com",
            href: "mailto:hello@example.com",
          },
        ]}
      />
    </div>
  );
}
