"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Newsletter3 from "./component";

const stageWidth = 560;
const stageHeight = 400;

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
    <div
      ref={outer}
      className="flex h-full w-full items-center justify-center overflow-hidden bg-paper text-ink"
    >
      <div className="shrink-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const typedAddress = "regular@example.com";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const mount = mountRef.current;
    if (!mount) return undefined;
    let cancelled = false;
    const later = (fn: () => void, delay: number) => {
      const timer = window.setTimeout(() => {
        if (!cancelled) fn();
      }, delay);
      timersRef.current.push(timer);
    };

    const typeAddress = (index: number) => {
      const input = mount.querySelector<HTMLInputElement>('input[name="email"]');
      if (!input) return;
      input.value = typedAddress.slice(0, index);
      if (index < typedAddress.length) later(() => typeAddress(index + 1), 35);
    };

    // Type the address once, submit it inside the poster window, then rest.
    later(() => typeAddress(1), 450);
    later(() => {
      mount.querySelector("form")?.requestSubmit();
    }, 1300);

    return () => {
      cancelled = true;
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div ref={rootRef} className="h-full w-full" onPointerDown={stopDemo} onKeyDown={stopDemo}>
      <Stage>
        <style>{`
          .offers-demo > section { padding: 20px 18px 92px !important; }
          .offers-demo .container { max-width: 440px !important; padding-inline: 0 !important; }
          .offers-demo [data-slot="badge"] { height: 24px !important; margin-bottom: 8px !important; padding-inline: 12px !important; font-size: 12px !important; }
          .offers-demo h2 { margin-bottom: 10px !important; font-size: 30px !important; line-height: 1.12 !important; letter-spacing: -0.02em !important; }
          .offers-demo h2 + p { margin-bottom: 16px !important; max-width: 440px !important; font-size: 14px !important; line-height: 1.35 !important; }
          .offers-demo label { margin-bottom: 6px !important; font-size: 13px !important; }
          .offers-demo form { margin-bottom: 10px !important; padding: 5px !important; }
          .offers-demo input[type="email"] { height: 38px !important; font-size: 14px !important; }
          .offers-demo button[aria-label="Subscribe"] { width: 38px !important; height: 38px !important; margin-left: 6px !important; }
          .offers-demo form + p { font-size: 12px !important; line-height: 1.3 !important; }
        `}</style>
        <div ref={mountRef} className="offers-demo relative h-full w-full">
          <Newsletter3
            badgeText="Offers"
            heading="Seasonal offers, once a month"
            description="One email a month: the new seasonal menu, dates for open evenings and a treat on your birthday."
            labelText="Email address"
            placeholder="you@example.com"
            privacyPrefix="We never share your address. "
            privacyLinkText="Read the small print"
            privacyLinkHref="#privacy"
            onSubmit={() => setSubmitted(true)}
          />
          {submitted ? (
            <p
              className="absolute right-4 top-4 z-20 m-0 rounded-full border border-rail bg-white px-3 py-1 text-[12px] font-semibold text-ink shadow-sm"
              role="status"
            >
              Thanks, you are on the list.
            </p>
          ) : null}
        </div>
      </Stage>
    </div>
  );
}
