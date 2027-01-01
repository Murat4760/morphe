"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import WhatChangedMenu, { type MenuChangeItem } from "./component";

const stageWidth = 280;
const stageHeight = 210;

function Stage({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return undefined;
    const update = () => setScale(Math.max(0.1, outer.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outerRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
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
    const update = () => setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const items: MenuChangeItem[] = [
  { name: "Celeriac soup", detail: "pear, hazelnut, chive oil", price: "£8", status: "unchanged", originalIndex: 0 },
  { name: "Charred leeks", detail: "sesame cream, crisp capers", price: "£9", status: "new", originalIndex: 1 },
  { name: "Lamb shoulder", detail: "swede, mint sauce", price: "£19", status: "back", originalIndex: 2 },
  { name: "Plum sorbet", detail: "ginger crumbs, cold custard", price: "£7", status: "gone", originalIndex: 3 },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const interruptedRef = useRef(false);
  const [showOld, setShowOld] = useState(false);

  useEffect(() => {
    if (reduced === null) return undefined;
    if (reduced) {
      const timer = window.setTimeout(() => setShowOld(true), 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      if (!interruptedRef.current) setShowOld(true);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const interrupt = () => {
    interruptedRef.current = true;
  };

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDownCapture={interrupt} onPointerDownCapture={interrupt}>
      <Stage>
        <style>{`
          .wcm-demo-card { position: relative; width: 258px; height: 150px; margin: 3px auto 0; padding: 5px 8px; overflow: hidden; font-size: 12px; }
          .wcm-demo-card .wcm-head { display: block; }
          .wcm-demo-card .wcm-kicker { font-size: 7.5px; }
          .wcm-demo-card .wcm-title { font-size: 15px; }
          .wcm-demo-card .wcm-toggle { position: absolute; top: 5px; right: 6px; width: 68px; margin: 0; padding: 2px 5px; font-size: 8px; line-height: 1.05; }
          .wcm-demo-card .wcm-summary { width: 170px; gap: 2px; margin-top: 4px; }
          .wcm-demo-card .wcm-group { display: flex; align-items: baseline; padding: 2px 3px; border-radius: 4px; }
          .wcm-demo-card .wcm-count { font-size: 10px; }
          .wcm-demo-card .wcm-status { margin-left: 2px; font-size: 7px; }
          .wcm-demo-card .wcm-names { display: none; }
          .wcm-demo-card .wcm-list { margin-top: 4px; }
          .wcm-demo-card .wcm-row { grid-template-columns: 23px minmax(0, 1fr) auto; gap: 3px; min-height: 20px; padding-block: 2px; }
          .wcm-demo-card .wcm-badge { width: auto; font-size: 6.8px; }
          .wcm-demo-card .wcm-dish { display: flex; align-items: baseline; gap: 4px; min-width: 0; }
          .wcm-demo-card .wcm-name { font-size: 10.5px; white-space: nowrap; }
          .wcm-demo-card .wcm-detail { flex: 1; font-size: 8.2px; }
          .wcm-demo-card .wcm-price { font-size: 9.5px; }
        `}</style>
        <div className="wcm-demo-card shelf">
          <WhatChangedMenu
            items={items}
            onShowOldChange={setShowOld}
            showOld={showOld}
            since="6 January"
          />
        </div>
      </Stage>
    </div>
  );
}
