"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import BlindsTransition from "./component";

const stageWidth = 520;
const stageHeight = 390;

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

function Room({
  src,
  alt,
  name,
  detail,
  className = "",
  ...rest
}: {
  src: string;
  alt: string;
  name: string;
  detail: string;
  className?: string;
} & Record<string, unknown>) {
  return (
    <figure className={`room ${className}`.trim()} {...rest}>
      <img src={src} alt={alt} decoding="async" />
      <figcaption>
        <b>{name}</b>
        <span>{detail}</span>
      </figcaption>
    </figure>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const mount = mountRef.current;
    if (!mount) return undefined;
    const press = (kind: string) => {
      mount
        .querySelector<HTMLButtonElement>(`button[data-blinds-go="${kind}"]`)
        ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    };
    // The first open finishes inside the poster window, then the demo rests on the new room.
    const steps: Array<[number, string]> = [[1000, "open"]];
    timersRef.current = steps.map(([delay, kind]) => window.setTimeout(() => press(kind), delay));
    return () => {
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
          .blinds-demo .blinds { display: flex; flex-direction: column-reverse; height: 100%; gap: 10px; padding: 10px; box-sizing: border-box; }
          .blinds-demo .blinds-stack { flex: 1; min-height: 0; border-radius: 8px; grid-template-rows: minmax(0, 1fr); }
          .blinds-demo .blinds-bar { padding: 0 2px; }
          .blinds-demo .room { position: relative; margin: 0; height: 100%; }
          .blinds-demo .room img { display: block; width: 100%; height: 100%; object-fit: cover; }
          .blinds-demo .room figcaption { position: absolute; left: 8px; top: 8px; display: grid; padding: 5px 9px; border-radius: 4px; background: rgb(20 24 31 / .72); color: #fff; font-size: 12px; line-height: 1.3; }
          .blinds-demo .room figcaption b { font-weight: 600; font-size: 13px; }
          .blinds-demo .room figcaption span { color: #d5dbe4; }
        `}</style>
        <div ref={mountRef} className="blinds-demo h-full w-full">
          <BlindsTransition title="The space">
            <Room
              src="/library/samples/06.webp"
              alt="Dining room at night"
              name="Dining room"
              detail="48 seats, candles after 19:00"
            />
            <Room
              src="/library/samples/10.webp"
              alt="Three cocktails on the bar"
              name="The bar"
              detail="Counter seating for six"
            />
            <Room
              src="/library/samples/07.webp"
              alt="Pizza in the wood-fired oven"
              name="The oven"
              detail="Oak-fired every evening"
            />
          </BlindsTransition>
        </div>
      </Stage>
    </div>
  );
}
