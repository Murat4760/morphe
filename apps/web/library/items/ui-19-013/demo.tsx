"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import CollapsedPathMenu from "./component";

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
  const [open, setOpen] = useState(false);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
  const autoOpen = useRef(true);
  const portalRef = useCallback((node: HTMLDivElement | null) => setPortalContainer(node), []);

  useEffect(() => {
    if (reduced === null) return undefined;
    const timer = window.setTimeout(() => setOpen(true), reduced ? 0 : 450);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full bg-paper text-ink">
      <div ref={portalRef} className="ui19013-scope @container relative h-full w-full overflow-hidden">
        <style>{`
          .ui19013-scope [data-slot="breadcrumb-list"]{font-size:4.8cqw;gap:1.6cqw}
          .ui19013-scope [data-slot="dropdown-menu-trigger"] [role="presentation"]{width:5cqw;height:5cqw}
          .ui19013-scope [data-slot="dropdown-menu-trigger"] svg{width:3.6cqw;height:3.6cqw}
          .ui19013-scope [data-slot="breadcrumb-separator"] svg{width:3.6cqw;height:3.6cqw}
          .ui19013-scope [data-slot="dropdown-menu-content"]{min-width:42cqw;font-size:4.4cqw;padding:1cqw}
          .ui19013-scope [data-slot="dropdown-menu-item"]{min-height:8cqw;padding:1.4cqw 2.2cqw;border-radius:1.4cqw;font-size:3.9cqw}
        `}</style>
        <div className="absolute inset-x-0 bottom-[20cqw] top-0 flex flex-col items-center pt-[9cqw]">
          <div className="text-[4.8cqw] leading-none [&_a]:font-medium [&_a]:text-steel [&_a:hover]:text-ink [&_li]:text-steel">
            <CollapsedPathMenu
              currentLabel="Private dining"
              homeHref="#home"
              homeLabel="Home"
              items={[
                { label: "Menu", href: "#menu" },
                { label: "Visit", href: "#visit" },
              ]}
              onOpenAutoFocus={(event) => {
                if (autoOpen.current) {
                  event.preventDefault();
                  autoOpen.current = false;
                }
              }}
              onOpenChange={setOpen}
              open={open}
              portalContainer={portalContainer}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
