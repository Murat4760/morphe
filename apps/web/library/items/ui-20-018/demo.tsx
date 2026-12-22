"use client";

import RatedDishTile from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .rated-demo article > div:first-child img {
          height: 26cqw;
          aspect-ratio: auto;
        }
        .rated-demo article > div:last-child {
          padding: 2.6cqw;
        }
        .rated-demo h3 {
          font-size: 5.2cqw;
          line-height: 1.1;
        }
        .rated-demo h3 + div {
          margin-top: 1.3cqw;
          gap: 1.2cqw;
        }
        .rated-demo h3 + div svg {
          width: 4cqw;
          height: 4cqw;
        }
        .rated-demo h3 + div p {
          font-size: 4.1cqw;
          line-height: 1.1;
        }
        .rated-demo h3 + div + p {
          margin-top: 1.1cqw;
          font-size: 5.2cqw;
          line-height: 1.1;
        }
      `}</style>
      <div className="absolute inset-x-0 top-0 bottom-[max(56px,27%)] flex items-center justify-center px-[5cqw]">
        <div className="rated-demo w-[84cqw]">
          <RatedDishTile
            name="Baked sea bass"
            href="#"
            imageSrc="/library/samples/02.webp"
            imageAlt="Baked fish with lemon and tomato"
            imageWidth={1200}
            imageHeight={900}
            rating={4.6}
            reviewCount={212}
            reviewLabel="sample reviews"
            price="£18.00"
          />
        </div>
      </div>
    </div>
  );
}
