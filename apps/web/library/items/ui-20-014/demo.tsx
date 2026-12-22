"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import AddressHoursFooter, {
  type FooterDetail,
  type FooterLinkGroup,
  type FooterSocialLink,
} from "./component";

const stageWidth = 560;
const stageHeight = 308;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

const details: FooterDetail[] = [
  {
    term: "Opening hours",
    lines: ["Tue–Sat 12:00–23:00", "Sun 12:00–18:00"],
  },
  {
    term: "Contact",
    lines: [{ text: "000 000 0000", href: "tel:0000000000" }],
  },
];

const groups: FooterLinkGroup[] = [
  {
    id: "footer-food",
    title: "Food and drink",
    links: [
      { label: "Menu", href: "/menu" },
      { label: "Bookings", href: "/booking" },
      { label: "Private dining", href: "/private-dining" },
      { label: "Gift vouchers", href: "/gift-vouchers" },
    ],
  },
  {
    id: "footer-visit",
    title: "Visit",
    links: [
      { label: "Allergens", href: "/allergens" },
      { label: "Access", href: "/access" },
      { label: "Find us", href: "/find-us" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

const socialLinks: FooterSocialLink[] = [
  { label: "Instagram", href: "https://www.instagram.com/", icon: "instagram" },
  { label: "Facebook", href: "https://www.facebook.com/", icon: "facebook" },
];

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .footer-demo, .footer-demo > footer { height: 100%; }
        .footer-demo > footer > div { display: flex; flex-direction: column; max-width: none; height: 100%; padding: 13px 18px 11px; }
        .footer-demo [data-footer-main] { flex: 1; min-height: 0; grid-template-columns: 1.2fr 0.9fr 0.9fr; gap: 18px; align-items: start; }
        .footer-demo [data-footer-main] svg { height: 24px; width: auto; }
        .footer-demo address { margin-top: 10px; font-size: 18px; line-height: 1.16; }
        .footer-demo dl { margin-top: 10px; font-size: 18px; line-height: 1.16; }
        .footer-demo dl > div + div { margin-top: 8px; }
        .footer-demo dd { margin-top: 2px; }
        .footer-demo dt, .footer-demo nav h2 { font-size: 18px; line-height: 1.1; }
        .footer-demo [data-footer-links] { max-height: 144px; gap: 14px; padding-right: 7px; scrollbar-color: rgba(20,24,26,0.34) transparent; scrollbar-width: thin; }
        .footer-demo nav ul { margin-top: 8px; font-size: 18px; line-height: 1.16; }
        .footer-demo nav li + li { margin-top: 6px; }
        .footer-demo [data-footer-bottom] { margin-top: auto; gap: 8px; padding-top: 8px; }
        .footer-demo [data-footer-bottom] p { font-size: 15px; line-height: 1.1; }
        .footer-demo [data-footer-bottom] ul { gap: 10px; }
        .footer-demo [data-footer-bottom] ul a { padding: 4px; margin: -4px; }
        .footer-demo [data-footer-bottom] ul svg { width: 18px; height: 18px; }
      `}</style>
      <div className="footer-demo w-full bg-white">
        <AddressHoursFooter
          addressLines={["12 Harbour Road", "Margate CT9 1AA"]}
          copyright="© 2026. All rights reserved."
          details={details}
          groups={groups}
          homeHref="/"
          homeLabel="Restaurant home"
          socialLinks={socialLinks}
        />
      </div>
    </Stage>
  );
}
