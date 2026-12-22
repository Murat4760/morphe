"use client";

import CenteredLinksHeader from "./component";

const links = [
  { label: "Menu", href: "#" },
  { label: "Hours", href: "#" },
  { label: "Story", href: "#" },
  { label: "Visit", href: "#" },
];

export default function Demo() {
  return (
    <div className="header-demo @container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .header-demo [data-header-inner] { height: 52px; }
        .header-demo [data-desktop-nav] ul { gap: 18px; }
        .header-demo [data-desktop-nav] a { font-size: 19px; line-height: 1; }
        .header-demo [data-header-primary], .header-demo [data-header-secondary] { display: inline-flex; min-height: 44px; align-items: center; padding: 10px 14px; font-size: 17px; line-height: 1; }
        .header-demo [data-mobile-nav] { padding: 8px; }
        .header-demo [data-mobile-nav] ul { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; }
        .header-demo [data-mobile-nav] a { display: flex; min-height: 44px; align-items: center; font-size: 15px; line-height: 1; }
        .header-demo button[aria-controls] { display: inline-flex; width: 44px; height: 44px; align-items: center; justify-content: center; }
      `}</style>
      <div className="pt-[2cqw]">
        <CenteredLinksHeader
          brandLabel="Corner kitchen home"
          links={links}
          primaryAction={{ label: "Book", href: "#" }}
          secondaryAction={{ label: "Call", href: "#" }}
        />
        <section className="px-[5cqw] pt-[3cqw]" aria-labelledby="header-demo-title">
          <p className="font-mono text-[3.1cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Lunch from 12:00
          </p>
          <h2 id="header-demo-title" className="display mt-[1.6cqw] text-[7.2cqw] leading-none">
            A small room for soup, bread and pie
          </h2>
          <p className="mt-[1.6cqw] text-[3.5cqw] leading-snug text-steel">
            Mushroom flatbread and apple pie. Mains from £9.
          </p>
        </section>
      </div>
    </div>
  );
}
