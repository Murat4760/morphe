"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { TextRepel } from "./component";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [width, setWidth] = useState(280);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const update = () => setWidth(Math.max(1, root.clientWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let realPointer = false;
    const onReal = () => {
      realPointer = true;
      setPointer(null);
    };
    root.addEventListener("pointerenter", onReal);

    let raf = 0;
    let start = 0;
    const ease = (value: number) => 1 - ((1 - value) ** 3);
    const tick = (now: number) => {
      if (!start) start = now;
      const elapsed = (now - start) / 1000;
      const text = root.querySelector<HTMLElement>(".fd-tr");
      const rect = text?.getBoundingClientRect();
      if (!realPointer && rect && rect.width > 0 && elapsed < 1.45) {
        const y = rect.bottom + width * 0.04;
        let x = rect.left - width * 0.2;
        if (elapsed >= 0.25) x = rect.left + rect.width * (0.08 + ease((elapsed - 0.25) / 1.2) * 0.62);
        setPointer({ x, y });
      }
      if (elapsed < 1.45) raf = requestAnimationFrame(tick);
      else if (!realPointer) setPointer(null);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      root.removeEventListener("pointerenter", onReal);
    };
  }, [reduced, width]);

  const radius = Math.max(42, Math.round(width * 0.18));
  const strength = Math.max(12, Math.round(width * 0.045));

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 bottom-[20cqw] top-0 flex flex-col items-center justify-center px-[7cqw]">
        <TextRepel
          as="h2"
          className="text-center font-display text-[11cqw] font-extrabold leading-none tracking-[-0.02em] text-ink"
          damping={30}
          demoPointer={pointer}
          mode="repel"
          radius={radius}
          stiffness={380}
          strength={strength}
          text="Warm bread"
          tilt
        />
        <p className="mt-[2.4cqw] max-w-[28ch] text-center text-[4cqw] font-medium leading-[1.2] text-steel">
          Baked at six each morning.
        </p>
      </div>
    </div>
  );
}
