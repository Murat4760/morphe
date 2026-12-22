"use client";

import FlavourSwatchTile, { type FlavourSwatch } from "./component";

const swatches: FlavourSwatch[] = [
  { name: "honey", className: "bg-white" },
  { name: "pistachio", className: "bg-emerald-600" },
  { name: "cocoa", className: "bg-gray-950" },
];

const price = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
}).format(7.5);

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .swatch-demo {
          width: 66cqw;
        }
        .swatch-demo > div:last-child {
          padding: 3cqw;
        }
        .swatch-demo h3 {
          font-size: 5cqw;
          line-height: 1.05;
          letter-spacing: -0.02em;
        }
        .swatch-demo [data-swatch-row] {
          margin-top: 1.5cqw;
          gap: 1.5cqw;
        }
        .swatch-demo [data-swatch-dots] span {
          width: 4cqw;
          height: 4cqw;
        }
        .swatch-demo [data-swatch-names] {
          font-size: 4.1cqw;
          line-height: 1.1;
        }
        .swatch-demo [data-swatch-price] {
          margin-top: 1.5cqw;
          font-size: 4.8cqw;
          line-height: 1;
        }
      `}</style>
      <div className="flex h-[55cqw] items-center justify-center">
        <FlavourSwatchTile
          className="swatch-demo"
          name="Pistachio baklava"
          href="#pistachio-baklava"
          imageSrc="/library/samples/04.webp"
          imageAlt="Two pieces of pistachio baklava on a white plate"
          width={1200}
          height={900}
          imageClassName="aspect-[5/2] w-full object-cover object-center"
          swatches={swatches}
          price={price}
          onClick={(event) => event.preventDefault()}
        />
      </div>
    </div>
  );
}
