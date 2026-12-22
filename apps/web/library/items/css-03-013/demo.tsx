"use client";

import TileImageAssembly from "./component";

export default function Demo() {
  return (
    <div className="tile-demo h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .tile-demo .image-assemble { --ia-sweep: 1800ms; }
        @media (prefers-reduced-motion: reduce) {
          [data-preview-item] .tile-demo .js .image-assemble:not(.ia-done) img { opacity: 0; }
          [data-preview-item] .tile-demo .ia-tiles { display: grid; }
        }
      `}</style>
      <TileImageAssembly
        src="/library/samples/07.webp"
        alt="Pizza in a wood-fired oven"
        width={192}
        height={144}
        cols={10}
        rows={6}
      />
    </div>
  );
}
