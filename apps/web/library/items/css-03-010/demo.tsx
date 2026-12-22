"use client";



import { useEffect, useRef, useState, type RefObject } from "react";

import PullCordLighting from "./component";

import type { PullCordRoot } from "./pull-cord";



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

  const timersRef = useRef<number[]>([]);

  const reduced = useStandaloneReducedMotion(rootRef);

  const [width, setWidth] = useState(0);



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

    if (reduced !== false || !width) return undefined;

    const cord = rootRef.current?.querySelector<PullCordRoot>(".pull-cord");

    if (!cord?.cord) return undefined;

    timersRef.current = [900, 4300].map((delay) => window.setTimeout(() => cord.cord?.pull(), delay));

    return () => {

      timersRef.current.forEach((timer) => window.clearTimeout(timer));

      timersRef.current = [];

    };

  }, [reduced, width]);



  const stopDemo = () => {

    timersRef.current.forEach((timer) => window.clearTimeout(timer));

    timersRef.current = [];

  };



  const length = width ? Math.round(width * 0.2) : 56;



  return (

    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-ink" onPointerDown={stopDemo} onKeyDown={stopDemo}>

      {reduced !== null && width > 0 && (

        <article className="pull-demo" id="pull-demo-card" data-theme="dark" aria-labelledby="pull-demo-title">

          <style>{`

            .pull-demo{position:relative;width:100%;height:100%;overflow:hidden;background:var(--color-paper);color:var(--color-ink);transition-property:background-color,color;transition-duration:70ms;transition-timing-function:linear}

            .pull-demo[data-theme="dark"]{background:var(--color-ink);color:var(--color-paper);transition-duration:260ms}

            .pull-demo__pool{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 84% 8%,color-mix(in srgb,var(--color-plate) 30%,transparent),transparent 58%);transition-property:opacity;transition-duration:inherit}

            .pull-demo[data-theme="light"] .pull-demo__pool{opacity:1}

            .pull-demo__content{position:absolute;left:6cqw;top:4cqw;width:64cqw}

            .pull-demo__eyebrow{margin:0;color:var(--color-steel);font-family:var(--font-mono,ui-monospace,monospace);font-size:3.8cqw;font-weight:600;letter-spacing:.08em;line-height:1.2;text-transform:uppercase}

            .pull-demo[data-theme="dark"] .pull-demo__eyebrow,.pull-demo[data-theme="dark"] .pull-demo__copy{color:color-mix(in srgb,var(--color-paper) 68%,transparent)}

            .pull-demo__title{margin:1cqw 0 0;font-size:8cqw;font-weight:650;letter-spacing:-.02em;line-height:1;text-wrap:balance}

            .pull-demo__copy{margin:2.2cqw 0 0;color:var(--color-steel);font-size:4cqw;line-height:1.25}

            .pull-demo__menu{display:grid;gap:1.4cqw;margin:1.5cqw 0 0;padding:0;font-size:4.1cqw;line-height:1.2;list-style:none}

            .pull-demo__menu li{display:flex;justify-content:space-between;gap:3cqw;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent);padding-bottom:1.2cqw}

            .pull-demo__price{font-variant-numeric:tabular-nums}

            .pull-demo__hint{width:52cqw;margin:1cqw 0 0;color:var(--color-steel);font-size:3.7cqw;font-weight:600;line-height:1.2}

            .pull-demo[data-theme="dark"] .pull-demo__hint{color:color-mix(in srgb,var(--color-paper) 68%,transparent)}

            .pull-demo__lamp{position:absolute;right:8cqw;top:0;width:18cqw;height:15cqw;pointer-events:none}

            .pull-demo__rod{position:absolute;left:calc(50% - 1px);top:0;width:2px;height:34%;background:var(--color-steel)}

            .pull-demo__shade{position:absolute;inset:30% 0 28%;border-radius:999px 999px 4px 4px;background:linear-gradient(100deg,rgb(255 255 255/.18),transparent 42%,rgb(0 0 0/.2)),var(--color-steel)}

            .pull-demo__bulb{position:absolute;left:35%;top:68%;width:30%;height:23%;border-radius:5px 5px 999px 999px;background:color-mix(in srgb,var(--color-steel) 45%,var(--color-paper));transition-property:background-color;transition-duration:inherit}

            .pull-demo[data-theme="light"] .pull-demo__bulb{background:var(--color-plate)}

            .pull-demo .pull-cord{position:absolute;right:8.5cqw;top:12cqw;z-index:2}

          `}</style>

          <div className="pull-demo__pool" aria-hidden="true" />

          <div className="pull-demo__lamp" aria-hidden="true">

            <span className="pull-demo__rod" />

            <span className="pull-demo__shade" />

            <span className="pull-demo__bulb" />

          </div>

          <div className="pull-demo__content">

            <p className="pull-demo__eyebrow">Tonight</p>

            <h2 className="pull-demo__title" id="pull-demo-title">Wood-fired supper</h2>

            <p className="pull-demo__copy">Tuesday–Sunday, 17:00–22:30.</p>

            <ul className="pull-demo__menu">

              <li><span>Celeriac soup</span><span className="pull-demo__price">£7</span></li>

              <li><span>Baked fish</span><span className="pull-demo__price">£18</span></li>

            </ul>

            <p className="pull-demo__hint" id="pull-demo-hint">Pull the cord for light or dark</p>

          </div>

          <PullCordLighting

            target="#pull-demo-card"

            length={length}

            label="Dining room light, light theme"

            describedBy="pull-demo-hint"

          />

        </article>

      )}

    </div>

  );

}

