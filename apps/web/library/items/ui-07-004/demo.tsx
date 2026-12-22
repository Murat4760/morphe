"use client";

import { FaInstagram, FaPhone } from "react-icons/fa6";
import { Footer5 } from "./component";

export default function Demo() {
  return (
    <div className="footer-demo @container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .footer-demo > footer {
          min-height: 100%;
        }
        .footer-demo > footer > div:nth-child(1) {
          padding: 2cqw 4cqw 1cqw;
        }
        .footer-demo > footer > div:nth-child(1) span {
          font-size: 4.2cqw !important;
        }
        .footer-demo > footer > div:nth-child(1) > div {
          flex-direction: row !important;
          align-items: center !important;
          gap: 2cqw !important;
        }
        .footer-demo > footer > div:nth-child(1) [data-slot="button"] {
          width: 6cqw !important;
          height: 6cqw !important;
          min-width: 44px;
          min-height: 44px;
          border-radius: 1.2cqw;
        }
        .footer-demo > footer > div:nth-child(2) {
          padding-inline: 4cqw;
        }
        .footer-demo > footer > div:nth-child(3) {
          padding: 1.8cqw 4cqw;
        }
        .footer-demo > footer > div:nth-child(3) > div {
          display: grid;
          grid-template-columns: 1fr 1.5fr !important;
          gap: 3cqw;
        }
        .footer-demo > footer > div:nth-child(3) > div > div {
          grid-column: auto !important;
        }
        .footer-demo h3,
        .footer-demo h4 {
          font-size: 3.3cqw !important;
          line-height: 1.2 !important;
        }
        .footer-demo h3 {
          margin-bottom: 1.1cqw;
        }
        .footer-demo > footer a[href^="tel:"] {
          gap: 1.2cqw;
          border-radius: 1.8cqw;
          padding: 1.3cqw;
        }
        .footer-demo > footer a[href^="tel:"] > div:first-child {
          width: 5.5cqw;
          height: 5.5cqw;
          border-radius: 1.2cqw;
        }
        .footer-demo > footer a[href^="tel:"] svg {
          width: 2.8cqw;
          height: 2.8cqw;
        }
        .footer-demo > footer a[href^="tel:"] span {
          font-size: 3.1cqw !important;
          line-height: 1.25 !important;
        }
        .footer-demo > footer > div:nth-child(3) > div > div:first-child,
        .footer-demo > footer > div:nth-child(3) > div > div:last-child > div > div {
          gap: 1cqw !important;
        }
        .footer-demo > footer > div:nth-child(3) ul {
          gap: 0.7cqw !important;
        }
        .footer-demo > footer > div:nth-child(3) li a {
          font-size: 3.1cqw !important;
          line-height: 1.25 !important;
        }
        .footer-demo > footer > div:nth-child(3) > div > div:last-child > div {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          gap: 2cqw !important;
        }
        .footer-demo > footer > div:nth-child(4) span {
          font-size: 11cqw !important;
          line-height: 0.85 !important;
          letter-spacing: 0.08em;
        }
        .footer-demo > footer > div:nth-child(4) span + div,
        .footer-demo > footer > div:nth-child(4) .from-background {
          display: none;
        }
        .footer-demo > footer > div:nth-child(4) > div:first-child > div:first-child {
          padding-top: 0;
        }
        .footer-demo > footer > div:nth-child(4) > div.absolute {
          position: static !important;
          transform: none !important;
          translate: none !important;
          flex-direction: row;
          padding: 0 4cqw 1cqw;
        }
        .footer-demo > footer > div:nth-child(4) p,
        .footer-demo > footer > div:nth-child(4) div a {
          font-size: 2.6cqw !important;
          line-height: 1.2 !important;
        }
      `}</style>
      <Footer5
        brandName="Our kitchen"
        topNavLabel="Connect"
        socialLinks={[
          { icon: <FaInstagram className="h-[2.8cqw] w-[2.8cqw]" />, href: "#instagram", label: "Instagram" },
          { icon: <FaPhone className="h-[2.8cqw] w-[2.8cqw]" />, href: "tel:+44205550100", label: "Phone" },
        ]}
        contactCta={{
          icon: <FaPhone className="h-[2.8cqw] w-[2.8cqw]" />,
          title: "Book a table",
          description: "020\u00a0555\u00a00100",
          href: "tel:+44205550100",
        }}
        linkGroups={[
          {
            title: "Visit",
            links: [
              { label: "Menu", href: "#menu" },
              { label: "Opening hours", href: "#hours" },
              { label: "Find us", href: "#map" },
            ],
          },
          {
            title: "Table",
            links: [
              { label: "Allergies", href: "#allergies" },
              { label: "Events", href: "#events" },
              { label: "Gift cards", href: "#gifts" },
            ],
          },
        ]}
        copyright="© 2026 Our kitchen"
        legalLinks={[
          { label: "Privacy", href: "#privacy" },
          { label: "Terms", href: "#terms" },
        ]}
      />
    </div>
  );
}
