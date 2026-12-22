"use client";

import Footer21 from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="f21-demo h-full w-full">
        <style>{`
          .f21-demo footer {
            height: 100%; color: var(--color-ink); background: var(--color-paper);
          }
          .f21-demo footer > div { max-width: none !important; width: 100%; height: 100%; }
          .f21-demo footer > div > div:first-child,
          .f21-demo footer > div > div:last-child { display: none !important; }
          .f21-demo footer > div > div:nth-child(2) { height: 100%; background: var(--color-paper); }
          .f21-demo footer a { min-height: 0; text-decoration: none; }
          .f21-demo footer .grid:first-child,
          .f21-demo footer div[class*="md:grid-cols-4"] { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
          .f21-demo footer div[class*="md:grid-cols-4"] a {
            min-height: 6.8cqw; padding: 0.6cqw 0.5cqw !important; gap: 0.8cqw !important;
            border-bottom: 0 !important; font-size: 3cqw !important; line-height: 1.1 !important;
            letter-spacing: 0.08em !important; color: var(--color-steel) !important;
          }
          .f21-demo footer div[class*="md:grid-cols-4"] a svg { width: 2.6cqw; height: 2.6cqw; }
          .f21-demo footer div[class*="md:grid-cols-12"] {
            grid-template-columns: 1fr 2.15fr 1fr !important; gap: 2cqw !important;
            align-items: center !important; padding: 2.1cqw 3cqw !important;
          }
          .f21-demo footer div[class*="md:grid-cols-12"] > div { grid-column: auto !important; justify-content: center !important; }
          .f21-demo footer div[class*="md:grid-cols-12"] > div > div { gap: 1.1cqw !important; text-align: center !important; }
          .f21-demo footer div[class*="md:grid-cols-12"] > div > div a {
            min-height: 4.8cqw; font-size: 2.8cqw !important; line-height: 1.05 !important; letter-spacing: 0.07em !important;
          }
          .f21-demo footer div[class*="md:grid-cols-12"] > div:nth-child(2) { gap: 1.4cqw !important; }
          .f21-demo footer div[class*="md:grid-cols-12"] p {
            max-width: none !important; font-size: 3.7cqw !important; line-height: 1.16 !important; color: var(--color-ink) !important;
          }
          .f21-demo footer div[class*="md:grid-cols-12"] p + a {
            min-height: 8cqw; padding: 1cqw 2.5cqw !important; font-size: 3.15cqw !important; line-height: 1 !important;
            border-radius: 1cqw; white-space: nowrap;
          }
          .f21-demo footer div:has(> div svg):not(.grid) { padding: 1.1cqw 3cqw 0.8cqw !important; gap: 0.7cqw !important; }
          .f21-demo footer div:has(> div svg) > div:first-child { max-width: 60cqw !important; width: 60cqw !important; }
          .f21-demo footer div:has(> div svg) > div:last-child { font-size: 2.5cqw !important; line-height: 1 !important; white-space: normal !important; text-align: center; }
        `}</style>
        <Footer21
          brandName="KITCHEN"
          socialLinks={[
            { label: "Instagram", href: "#instagram" },
            { label: "Hours", href: "#hours" },
            { label: "Menu", href: "#menu" },
            { label: "Phone", href: "tel:+44205550100" },
          ]}
          leftLinks={[
            { label: "Menu", href: "#menu" },
            { label: "Hours", href: "#hours" },
          ]}
          rightLinks={[
            { label: "Book", href: "#book" },
            { label: "Find us", href: "#find-us" },
          ]}
          description="Seasonal plates, careful service and a quiet room for supper."
          buttonText="Book a table"
          buttonLink="#book"
          copyright="Our kitchen 2026"
        />
      </div>
    </div>
  );
}
