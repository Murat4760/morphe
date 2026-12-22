"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import FoldOutDirections, { type FoldOutDirectionsHandle } from "./component";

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

const hints = [
  "Folded. Drag or press arrows.",
  "One fold open: Exit 4.",
  "Two folds open: High Street.",
  "Open. We are on the right.",
];

function stepForFold(value: number) {
  return value === 0 ? 1 : value < 3 ? 2 : 3;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const foldRef = useRef<FoldOutDirectionsHandle>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [window.setTimeout(() => {
      foldRef.current?.set(3);
      setActiveStep(3);
      setHint(hints[3]);
    }, 450)];
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);


  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  const foldChanged = (value: number) => {
    setActiveStep(stepForFold(value));
    setHint(hints[value] ?? hints[0]);
  };
  const shownStep = activeStep ?? (reduced ? 3 : 1);
  const shownHint = hint ?? (reduced ? hints[3] : hints[0]);

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <Stage>
        <style>{`
          .fold-demo-card { width: 264px; margin: 8px auto 0; display: grid; grid-template-columns: 120px 1fr; gap: 7px; align-items: center; padding: 7px; }
          .fold-demo-text { display: grid; gap: 4px; align-content: start; min-width: 0; }
          .fold-demo-kicker { font-size: 8.5px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; color: #5c666b; line-height: 1; }
          .fold-demo-title { margin: 0; font-size: 15px; line-height: 1; font-weight: 800; letter-spacing: -.02em; }
          .fold-demo-meta { margin: 0; font-size: 9.5px; line-height: 1.15; color: #5c666b; }
          .fold-demo-steps { counter-reset: step; display: grid; gap: 2px; margin: 0; padding: 4px 0 0; border-top: 1px solid #c9cec8; list-style: none; }
          .fold-demo-steps li { counter-increment: step; display: grid; grid-template-columns: 13px 1fr; gap: 3px; font-size: 9.5px; line-height: 1.1; transition: color .3s; }
          .fold-demo-steps li::before { content: counter(step); width: 11px; height: 11px; border-radius: 50%; display: grid; place-items: center; font-size: 7.5px; font-weight: 800; color: #fff; background: #5c666b; transition: background-color .3s; }
          .fold-demo-steps li:not(.is-on) { color: #5c666b; }
          .fold-demo-steps li.is-on::before { background: #b8322a; }
          .fold-demo-hint { margin: 0; font-size: 8.5px; line-height: 1.1; color: #5c666b; }
          .fold-demo-map { width: 100%; min-width: 0; }
          .fold-map-art { font-family: var(--font-sans); }
          .fold-map-art .m-paper { fill: #f3eddc; }
          .fold-map-art .m-park { fill: #cfe0b4; }
          .fold-map-art .m-water { fill: #a9cfe0; }
          .fold-map-art .m-block rect { fill: #e7dec4; }
          .fold-map-art .m-river { fill: none; stroke: #a9cfe0; stroke-width: 10; stroke-linecap: round; }
          .fold-map-art .m-minor { fill: none; stroke: #fffaf0; stroke-width: 3; }
          .fold-map-art .m-hw-case { fill: none; stroke: #b98a2f; stroke-width: 11; }
          .fold-map-art .m-hw { fill: none; stroke: #f2c14e; stroke-width: 8; }
          .fold-map-art .m-ramp { fill: none; stroke: #f2c14e; stroke-width: 3.5; }
          .fold-map-art .m-main-case { fill: none; stroke: #c9bfa3; stroke-width: 8; }
          .fold-map-art .m-main { fill: none; stroke: #fff; stroke-width: 6; }
          .fold-map-art .m-bridge { fill: none; stroke: #6d6550; stroke-width: 1.6; }
          .fold-map-art .m-hall { fill: #7a2e2a; }
          .fold-map-art .m-lot { fill: #9bb1c9; }
          .fold-map-art .m-tower { fill: #7aa38c; }
          .fold-map-art .m-route { fill: none; stroke: #c8372d; stroke-width: 3.4; stroke-dasharray: 7 4; stroke-linecap: round; }
          .fold-map-art .m-start { fill: #fff; stroke: #c8372d; stroke-width: 2.5; }
          .fold-map-art .m-pin { fill: #c8372d; }
          .fold-map-art .m-pin-dot { fill: #fff; }
          .fold-map-art .m-number { fill: #c8372d; }
          .fold-map-art .m-number-text { fill: #fff; font-size: 14px; font-weight: 800; text-anchor: middle; }
        `}</style>
        <section className="fold-demo-card shelf" aria-labelledby="fold-demo-title">
          <div className="fold-demo-text">
            <p className="fold-demo-kicker">Directions</p>
            <h2 className="fold-demo-title" id="fold-demo-title">Find us</h2>
            <p className="fold-demo-meta">Tue–Sun 12:00–22:00<br />000 000 0000</p>
            <ol className="fold-demo-steps" id="fold-demo-steps">
              <li data-step="1" className={shownStep >= 1 ? "is-on" : undefined}>Take Exit 4.</li>
              <li data-step="2" className={shownStep >= 2 ? "is-on" : undefined}>Cross High Street.</li>
              <li data-step="3" className={shownStep >= 3 ? "is-on" : undefined}>Left at the tower.</li>
            </ol>
            <p className="fold-demo-hint" aria-live="polite">{shownHint}</p>
          </div>
          <div className="fold-demo-map">
            {reduced !== null ? (
              <FoldOutDirections
                ref={foldRef}
                panels={4}
                initialValue={reduced ? 3 : 0}
                ariaLabel="Fold-out map to the restaurant"
                ariaDescribedBy="fold-demo-steps"
                onFoldChange={foldChanged}
              >
                <svg className="fold-map-art" viewBox="0 0 240 110" aria-hidden="true" focusable="false">
                  <rect className="m-paper" width="240" height="110" />
                  <path className="m-park" d="M62 75 C 76 66 103 69 113 82 C 121 94 105 106 82 105 C 62 104 52 87 62 75 Z" />
                  <path className="m-water" d="M73 84 C 83 77 100 80 102 90 C 104 100 88 103 79 98 C 70 93 68 88 73 84 Z" />
                  <g className="m-block">
                    <rect x="122" y="8" width="24" height="17" rx="2" />
                    <rect x="151" y="8" width="22" height="17" rx="2" />
                    <rect x="196" y="55" width="30" height="18" rx="2" />
                    <rect x="196" y="79" width="30" height="17" rx="2" />
                    <rect x="49" y="8" width="24" height="20" rx="2" />
                    <rect x="80" y="8" width="26" height="20" rx="2" />
                  </g>
                  <path className="m-river" d="M-4 57 C 29 52 48 65 72 61 C 99 56 109 43 135 48 C 160 53 176 71 204 75 C 219 77 231 80 244 86" />
                  <g className="m-minor">
                    <path d="M118 6 V 32 M146 6 V 32 M174 6 V 34 M118 29 H 191" />
                    <path d="M47 6 V 32 H 110 M79 6 V 32" />
                    <path d="M192 53 H 236 M192 76 H 236 M192 99 H 236" />
                  </g>
                  <path className="m-hw-case" d="M24 -4 C 23 28 26 66 23 114" />
                  <path className="m-hw" d="M24 -4 C 23 28 26 66 23 114" />
                  <path className="m-ramp" d="M25 68 C 31 78 39 80 47 77 M24 82 C 30 74 39 72 47 77" />
                  <path className="m-main-case" d="M47 77 C 70 75 82 63 103 60 C 132 56 148 47 170 43 C 184 40 195 36 207 33" />
                  <path className="m-main" d="M47 77 C 70 75 82 63 103 60 C 132 56 148 47 170 43 C 184 40 195 36 207 33" />
                  <path className="m-bridge" d="M91 53 L 103 66 M99 51 L 111 64" />
                  <rect className="m-tower" x="166" y="35" width="9" height="18" rx="1.5" />
                  <path className="m-tower" d="M164 36 L 170.5 28 L 177 36 Z" />
                  <rect className="m-hall" x="207" y="18" width="23" height="17" rx="2" />
                  <rect className="m-lot" x="207" y="39" width="23" height="6" rx="1" />
                  <path className="m-route" d="M24 55 C 25 63 25 66 25 68 C 31 78 39 80 47 77 C 70 75 82 63 103 60 C 132 56 148 47 170 43 C 184 40 198 35 213 31" />
                  <circle className="m-start" cx="24" cy="55" r="4" />
                  <path className="m-pin" d="M218 22 c -7 0 -11 -5 -11 -10 c 0 -8 11 -18 11 -18 s 11 10 11 18 c 0 5 -4 10 -11 10 z" />
                  <circle className="m-pin-dot" cx="218" cy="10" r="3.6" />
                  <g aria-hidden="true">
                    <circle className="m-number" cx="46" cy="83" r="10" />
                    <text className="m-number-text" x="46" y="88">1</text>
                    <circle className="m-number" cx="105" cy="66" r="10" />
                    <text className="m-number-text" x="105" y="71">2</text>
                    <circle className="m-number" cx="181" cy="49" r="10" />
                    <text className="m-number-text" x="181" y="54">3</text>
                  </g>
                </svg>
              </FoldOutDirections>
            ) : null}
          </div>
        </section>
      </Stage>
    </div>
  );
}
