"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import GoToPagePagination from "./component";

const stageWidth = 560;
const stageHeight = 292;
const totalPages = 3;

const galleryPages: { image: string; caption: string }[][] = [
  [
    { image: "/library/samples/01.webp", caption: "Mezze table" },
    { image: "/library/samples/02.webp", caption: "Baked fish" },
    { image: "/library/samples/03.webp", caption: "Adana kebab" },
  ],
  [
    { image: "/library/samples/04.webp", caption: "Pistachio baklava" },
    { image: "/library/samples/05.webp", caption: "Tea" },
    { image: "/library/samples/06.webp", caption: "Dining room" },
  ],
  [
    { image: "/library/samples/07.webp", caption: "Wood-fired pizza" },
    { image: "/library/samples/08.webp", caption: "Salad bowl" },
    { image: "/library/samples/09.webp", caption: "Sourdough" },
  ],
];

function pageFromHash(): number | null {
  const match = /^#\/page\/(\d+)$/.exec(window.location.hash);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  if (parsed < 1 || parsed > totalPages) return null;
  return parsed;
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

function Stage({ children, rootRef }: { children: ReactNode; rootRef: RefObject<HTMLDivElement | null> }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootRef]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const update = () => {
      const fromHash = pageFromHash();
      if (fromHash !== null) setPage(fromHash);
    };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      setPage((current) => (current === 1 ? 2 : current));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <Stage rootRef={rootRef}>
      <style>{`
        .gallery-jump-demo [data-slot="pagination-link"] { width: 42px; height: 42px; font-size: 21px; }
        .gallery-jump-demo [data-slot="pagination-link"] svg { width: 20px; height: 20px; }
        .gallery-jump-demo [data-slot="pagination-ellipsis"] { width: 42px; height: 42px; }
        .gallery-jump-demo [data-slot="label"] { font-size: 20px; line-height: 1.1; }
        .gallery-jump-demo [data-slot="input"] { height: 42px; font-size: 20px; width: 64px; }
      `}</style>
      <div className="flex h-full flex-col items-center pt-[14px]">
        <p className="font-mono text-[17px] font-semibold uppercase tracking-[0.04em] text-steel">
          Gallery — page {page} of {totalPages}
        </p>
        <div className="mt-[10px] flex gap-[14px]">
          {galleryPages[page - 1].map((tile) => (
            <figure key={tile.image} className="w-[160px]">
              <img
                alt={tile.caption}
                className="h-[104px] w-[160px] rounded-[6px] object-cover"
                src={tile.image}
              />
              <figcaption className="mt-[4px] text-center text-[17px] leading-tight">
                {tile.caption}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="gallery-jump-demo mt-[12px] w-[516px]">
          <GoToPagePagination currentPage={page} paginationItemsToDisplay={6} totalPages={totalPages} />
        </div>
      </div>
    </Stage>
  );
}
