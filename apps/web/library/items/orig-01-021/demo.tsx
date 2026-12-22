"use client";

import DeliveryAreaCheck, { type DeliveryDistrict } from "./component";

const districts: DeliveryDistrict[] = [
  { id: "riverside", name: "Riverside", served: true, fee: 2.5, minimum: 18 },
  { id: "market-hill", name: "Market Hill", served: true, fee: 3, minimum: 20 },
  { id: "old-town", name: "Old Town", served: true, fee: 2, minimum: 16 },
  {
    id: "meadowend",
    name: "Meadowend",
    served: false,
    pickupPoint: "High street counter",
    pickupDetail: "8 min walk",
  },
  {
    id: "westfields",
    name: "Westfields",
    served: false,
    pickupPoint: "High street counter",
    pickupDetail: "12 min walk",
  },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2.5%] text-ink">
      <section className="shelf w-[94cqw] p-[1.7cqw] text-[clamp(11px,3.8cqw,22px)]" aria-label="Delivery area check demo">
        <DeliveryAreaCheck districts={districts} defaultDistrictId="riverside" />
      </section>
    </div>
  );
}
