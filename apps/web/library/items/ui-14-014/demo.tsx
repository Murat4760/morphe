"use client";

import { useEffect, useRef, useState, type ReactNode, type SVGProps } from "react";
import FlowerMenu from "./component";

const stageWidth = 280;
const stageHeight = 210;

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

function useStandaloneReducedMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

function PetalSvg({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      {children}
    </svg>
  );
}

function MenuIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <PetalSvg {...props}>
      <path d="M4 18h16" />
      <path d="M6 18a6 6 0 0 1 12 0" />
      <path d="M12 12v-2" />
      <path d="M10 10h4" />
    </PetalSvg>
  );
}

function BookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <PetalSvg {...props}>
      <rect x="5" y="5" width="14" height="15" rx="2" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
      <path d="M5 10h14" />
      <path d="M9 14h3" />
    </PetalSvg>
  );
}

function HoursIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <PetalSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </PetalSvg>
  );
}

function ContactIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <PetalSvg {...props}>
      <rect x="4" y="6" width="16" height="13" rx="2" />
      <path d="m5 8 7 5 7-5" />
    </PetalSvg>
  );
}

const links = [
  { icon: MenuIcon, href: "#menu", label: "Menu", newTab: false },
  { icon: BookIcon, href: "#booking", label: "Book a table", newTab: false },
  { icon: HoursIcon, href: "#hours", label: "Opening hours", newTab: false },
  { icon: ContactIcon, href: "#contact", label: "Contact", newTab: false },
];

export default function Demo() {
  const root = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(root);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setTimeout(() => {
      root.current?.querySelector<HTMLButtonElement>("button[aria-expanded]")?.click();
    }, 500);
    return () => window.clearTimeout(timer);
  }, [reducedFrame]);

  return (
    <Stage>
      <style>{`
        @layer components {
          [data-preview-item] .flower-petal {
            transition-property: transform, opacity !important;
            transition-duration: 220ms !important;
            transition-timing-function: cubic-bezier(0.2, 0, 0, 1) !important;
          }
        }
      `}</style>
      <div
        ref={root}
        className="flex h-full w-full justify-center pt-1"
        onClickCapture={(event) => {
          if ((event.target as Element).closest("a")) event.preventDefault();
        }}
      >
        {reducedFrame !== null && (
          <FlowerMenu
            menuItems={links}
            togglerSize={44}
            petalGap={4}
            animationDuration={220}
            triggerLabel="Open restaurant links"
            menuLabel="Restaurant shortcuts"
            defaultOpen={reducedFrame}
            focusOnOpen={false}
          />
        )}
      </div>
    </Stage>
  );
}
