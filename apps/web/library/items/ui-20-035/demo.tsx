"use client";

import { useEffect, useRef, useState } from "react";
import PhotoFractionPager from "./component";

const photos = [
  {
    name: "Fish",
    price: "£18",
    src: "/library/samples/02.webp",
    alt: "Baked fish with lemon and tomato",
  },
  {
    name: "Kebab",
    price: "£16",
    src: "/library/samples/03.webp",
    alt: "Lamb kebab with flatbread, rice and grilled pepper",
  },
  {
    name: "Baklava",
    price: "£7",
    src: "/library/samples/04.webp",
    alt: "Two pieces of pistachio baklava",
  },
  {
    name: "Tea",
    price: "£3",
    src: "/library/samples/05.webp",
    alt: "Black tea in a curved glass",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const userPaged = useRef(false);
  const [page, setPage] = useState(1);
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [inPreview, setInPreview] = useState(false);

  useEffect(() => {
    setInPreview(Boolean(rootRef.current?.closest("[data-preview-item]")));
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const holdStill = reduced !== false && !inPreview;

  useEffect(() => {
    if (holdStill) return undefined;
    const timer = window.setTimeout(() => {
      if (!userPaged.current) setPage(2);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [holdStill]);

  const changePage = (nextPage: number) => {
    userPaged.current = true;
    setPage(nextPage);
  };

  const active = photos[page - 1] ?? photos[0];

  return (
    <div
      ref={rootRef}
      className="@container h-full w-full overflow-hidden bg-paper text-ink"
    >
      <style>{`
        .photo-pager-035 ul { align-items: center; gap: 4.2857cqw; }
        .photo-pager-035 li { font-size: 5cqw; line-height: 11.4286cqw; letter-spacing: 0.08em; }
        .photo-pager-035 a {
          width: 11.4286cqw;
          height: 11.4286cqw;
          border-width: max(1px, 0.357cqw);
          border-radius: max(4px, 1.429cqw);
          touch-action: manipulation;
        }
        .photo-pager-035 svg { width: 5.714cqw; height: 5.714cqw; }
      `}</style>
      <div className="flex h-full w-full flex-col items-center justify-center pb-[20cqw]">
        <div className="relative size-[34cqw] overflow-hidden rounded-[2cqw] border border-rail bg-white">
          {photos.map((photo, index) => {
            const isActive = index + 1 === page;
            return (
              <img
                key={photo.src}
                src={photo.src}
                alt={isActive ? photo.alt : ""}
                aria-hidden={isActive ? undefined : true}
                width={1200}
                height={900}
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              />
            );
          })}
          <p className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-paper/90 px-[2cqw] py-[1.2cqw] text-[5cqw] font-semibold leading-none text-ink">
            <span className="min-w-0 truncate">{active.name}</span>
            <span className="ml-[2cqw] shrink-0 tabular-nums">{active.price}</span>
          </p>
        </div>
        <PhotoFractionPager
          ariaLabel="Dish photos"
          className="photo-pager-035 mt-[2cqw]"
          currentPage={page}
          totalPages={photos.length}
          getPageHref={(target) => `#dish-photo-${target}`}
          onPageChange={changePage}
        />
        <p className="sr-only" role="status">
          Showing {active.name}, page {page} of {photos.length}.
        </p>
      </div>
    </div>
  );
}
