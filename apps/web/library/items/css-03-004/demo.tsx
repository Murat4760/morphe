"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ConcertinaLinkStrip, { type ConcertinaLink } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const links: ConcertinaLink[] = [
  { href: "#mains", label: "Mains", meta: "8 dishes" },
  { href: "#bread", label: "Bread and sides", meta: "6 plates" },
  { href: "#pudding", label: "Pudding", meta: "4 choices" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [
      window.setTimeout(() => setOpen(true), 360),
      window.setTimeout(() => setOpen(false), 3400),
    ];
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  const shownOpen = reduced ? true : open;

  return (
    <div
      ref={rootRef}
      className="@container relative h-full w-full overflow-hidden bg-paper text-ink"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <style>{`
        .concertina-frame { position: absolute; inset: 0; background: var(--color-paper); }
        .concertina-head {
          height: 13cqw; display: flex; align-items: center; padding-inline: 4.5cqw;
          border-bottom: 1px solid var(--color-rail); background: var(--color-white);
          color: var(--color-ink); font-size: 4.3cqw; font-weight: 700; letter-spacing: -.01em;
        }
        .concertina-frame .shutter-toggle {
          position: absolute; z-index: 5; top: 2.6cqw; right: 3.5cqw; min-height: 8cqw;
          align-items: center; gap: 2cqw; padding: 1.5cqw 2.6cqw;
          border: 1px solid var(--color-rail); border-radius: 1.8cqw; background: var(--color-white);
          color: var(--color-ink); cursor: pointer; font: inherit; font-size: 3.9cqw; font-weight: 700;
          line-height: 1; touch-action: manipulation;
        }
        .concertina-frame .shutter-toggle:hover { border-color: var(--color-ink); }
        .concertina-frame .shutter-toggle:focus-visible { outline: 2px solid var(--color-ink); outline-offset: 2px; }
        .concertina-frame .burger,
        .concertina-frame .burger::before,
        .concertina-frame .burger::after {
          display: block; width: 3.7cqw; height: .55cqw; border-radius: 999px; background: currentColor;
        }
        .concertina-frame .burger { position: relative; }
        .concertina-frame .burger::before,
        .concertina-frame .burger::after { content: ""; position: absolute; left: 0; }
        .concertina-frame .burger::before { top: -1.25cqw; }
        .concertina-frame .burger::after { top: 1.25cqw; }
        .concertina-frame .toggle-text-open,
        .concertina-frame .shutter-toggle[aria-expanded="true"] .toggle-text { display: none; }
        .concertina-frame .shutter-toggle[aria-expanded="true"] .toggle-text-open { display: inline; }
        .concertina-frame .shutter-toggle[aria-expanded="true"] .burger { background: transparent; }
        .concertina-frame .shutter-toggle[aria-expanded="true"] .burger::before { top: 0; rotate: 45deg; }
        .concertina-frame .shutter-toggle[aria-expanded="true"] .burger::after { top: 0; rotate: -45deg; }
        .concertina-frame .shutter {
          position: absolute; z-index: 3; top: 13cqw; left: 0; right: 0;
          --shutter-slat: var(--color-plate); --shutter-ink: var(--color-ink);
          --shutter-ring: var(--color-ink); --shutter-joint: rgb(20 24 26 / .28);
        }
        .concertina-frame .shutter-slat > a {
          display: flex; min-height: 11cqw; align-items: baseline; justify-content: space-between;
          gap: 3cqw; padding: 3cqw 4.5cqw 2.7cqw;
        }
        .concertina-frame .s-name { font-size: 4.5cqw; font-weight: 750; letter-spacing: -.01em; line-height: 1.05; }
        .concertina-frame .s-count {
          color: rgb(20 24 26 / .7); font-size: 3.5cqw; font-weight: 650; line-height: 1.1; white-space: nowrap;
        }
        .concertina-page { padding: 4.5cqw; transition-property: opacity; transition-duration: 400ms; }
        .concertina-frame:has(.shutter-toggle[aria-expanded="true"]) .concertina-page { opacity: .3; }
        .concertina-page h2 {
          margin: 0; max-width: 18ch; font-family: var(--font-display); font-size: 7cqw;
          font-weight: 800; letter-spacing: -.02em; line-height: 1.02;
        }
        .concertina-page p {
          margin: 1.8cqw 0 0; max-width: 34ch; color: var(--color-steel);
          font-size: 4cqw; font-weight: 600; line-height: 1.2;
        }
        @media (prefers-reduced-motion: reduce) {
          .concertina-page { transition-duration: 0ms; }
        }
      `}</style>
      <div className="concertina-frame">
        <div className="concertina-head">Dinner sections</div>
        {reduced !== null && (
          <ConcertinaLinkStrip
            links={links}
            navLabel="Dinner sections"
            open={shownOpen}
            onOpenChange={setOpen}
          />
        )}
        <section className="concertina-page" aria-labelledby="concertina-special">
          <h2 id="concertina-special">Wood-fired fish, herb rice and bitter leaves.</h2>
          <p>Served from 18:00. £18 while it lasts.</p>
        </section>
      </div>
    </div>
  );
}
