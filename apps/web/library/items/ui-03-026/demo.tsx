"use client";

import { useEffect, useRef } from "react";
import InkBackground from "./component";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = rootRef.current;
    if (!host) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && !host.closest("[data-preview-item]")) return undefined;
    let raf = 0;
    const timer = window.setTimeout(() => {
      const target = host.querySelector<HTMLElement>(".ink-live");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const send = (x: number, y: number) => {
        target.dispatchEvent(new PointerEvent("pointermove", {
          bubbles: true,
          clientX: rect.left + rect.width * x,
          clientY: rect.top + rect.height * y,
          pointerType: "mouse",
        }));
      };
      const start = performance.now();
      const move = (now: number) => {
        const t = Math.min(1, (now - start) / 1400);
        send(0.24 + 0.52 * t, 0.39 + Math.sin(t * Math.PI * 2) * 0.07);
        if (t < 1) raf = requestAnimationFrame(move);
      };
      raf = requestAnimationFrame(move);
    }, 4300);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .ink-stack { transform: translateY(-1cqw); }
        .ink-note { margin: 0; max-width: 84cqw; color: #5c666b; font-size: 4.2cqw; font-weight: 600; line-height: 1.05; text-align: center; }
        .ink-price { display: inline-flex; min-height: 7.2cqw; align-items: center; border-radius: 999px; background: rgba(20,24,26,.08); padding: 1.1cqw 3cqw; color: #14181a; font-size: 4cqw; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
      `}</style>
      <InkBackground accent="#a74632" className="ink-live min-h-0 h-full" text="Fresh bread.">
        <div className="ink-stack flex flex-col items-center gap-[1.5cqw]">
          <p className="ink-note">Seed crust sourdough, baked at 11:30.</p>
          <span className="ink-price">£4.50 a loaf</span>
        </div>
      </InkBackground>
    </div>
  );
}
