"use client";

import { useState } from "react";
import ServiceWindowSelect from "./component";

const windows = [
  { value: "lunch", label: "12:00–14:00 · lunch" },
  { value: "early", label: "17:00–19:00 · early dinner" },
  { value: "late", label: "19:00–21:30 · dinner" },
];

export default function Demo() {
  const [selected, setSelected] = useState("early");

  return (
    <div className="service-window-demo h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .service-window-demo { container-type: inline-size; }
        .service-window-demo [data-slot="label"] {
          font-size: 4.2cqw !important;
          line-height: 1.1 !important;
        }
        .service-window-demo select {
          height: 15.7cqw !important;
          min-height: 44px;
          padding-left: 11cqw !important;
          padding-right: 10cqw !important;
          border-radius: 2cqw !important;
          font-size: 5cqw !important;
          line-height: 1.15 !important;
        }
        .service-window-demo .group svg {
          width: 5cqw !important;
          height: 5cqw !important;
        }
        .service-window-demo .group span:last-of-type {
          width: 9cqw !important;
        }
      `}</style>
      <div className="flex h-full w-full items-center justify-center px-[7cqw] pb-[max(56px,5cqw)]">
        <div className="w-full max-w-[86cqw]">
          <h2 className="display text-[5.4cqw] leading-none">Pick a collection window</h2>
          <div className="mt-[3cqw]">
            <ServiceWindowSelect
              label="Window"
              name="collection-window"
              onChange={(event) => setSelected(event.target.value)}
              value={selected}
              windows={windows}
            />
          </div>
          <p className="mt-[2cqw] text-[3.8cqw] leading-snug text-steel">
            Open today 12:00–22:00
          </p>
        </div>
      </div>
    </div>
  );
}
