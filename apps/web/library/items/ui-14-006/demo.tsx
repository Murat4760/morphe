"use client";

import Notes from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .kitchen-note-card {
          width: 66cqw !important;
          height: 42cqw !important;
          padding: 3.4cqw !important;
          border-radius: 5cqw !important;
        }
        .kitchen-note-card > p {
          font-size: 4.8cqw !important;
          line-height: 1.05 !important;
        }
        .kitchen-note-card > div {
          margin-top: 2.2cqw !important;
          gap: 1.4cqw !important;
        }
        .kitchen-note-card > div p {
          font-size: 4.1cqw !important;
          line-height: 1.18 !important;
        }
      `}</style>
      <div className="pt-[3cqw]">
        <Notes
          className="kitchen-note-card"
          title="Collection notes"
          lines={[
            "Order at the counter before 17:30.",
            "Pick up at the side door and bring your order number.",
          ]}
        />
      </div>
    </div>
  );
}
