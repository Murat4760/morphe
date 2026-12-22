"use client";

import { AmenityIcon, type AmenityIconName } from "./component";

const amenities: Array<{ icon: AmenityIconName; label: string }> = [
  { icon: "wifi", label: "Wi-fi" },
  { icon: "parking", label: "Parking" },
  { icon: "access", label: "Step-free" },
  { icon: "family", label: "Family" },
  { icon: "dogs", label: "Dogs" },
  { icon: "cards", label: "Cards" },
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="px-[3.5cqw] pt-[2.5cqw]">
        <section className="shelf mx-auto flex h-[50cqw] w-[93cqw] flex-col p-[3cqw]" aria-labelledby="amenities-title">
          <div className="flex items-center justify-between gap-[2cqw]">
            <h2 id="amenities-title" className="text-[4.8cqw] font-semibold leading-none">Good to know</h2>
            <p className="text-[3.6cqw] leading-none text-steel">Open 12:00 to 23:00</p>
          </div>
          <div className="mt-[2cqw] grid flex-1 grid-cols-3 content-center gap-[1.8cqw]">
            {amenities.map(({ icon, label }) => (
              <div key={icon} className="flex min-h-[15cqw] flex-col items-center justify-center gap-[1.3cqw] rounded-[2cqw] border border-rail bg-white px-[1cqw] py-[1.6cqw] text-center">
                <AmenityIcon name={icon} size="7.5cqw" />
                <p className="max-w-full truncate text-[4.1cqw] font-semibold leading-none">{label}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
