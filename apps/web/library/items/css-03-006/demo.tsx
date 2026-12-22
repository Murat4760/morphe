"use client";

import TearTicket from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-start px-[5cqw] pb-[20cqw] pt-[4cqw]">
        <div className="w-[65cqw]">
          <TearTicket
            autoDemo
            eyebrow="Kitchen workshop"
            titleFrom="Bread class"
            titleTo="Oven"
            fields={[
              { label: "Date", value: "Sat 9 Jan" },
              { label: "Starts", value: "18:30" },
              { label: "Price", value: "£42" },
              { label: "Allergen", value: "Gluten" },
            ]}
            reference="Ref BK-2481 · 000 000 0000"
            stampLabel="Arrived"
            stampValue="18:24"
            stubEyebrow="Class pass"
            stubValue="18:30"
            stubDetail="Oven · B4"
            stubAction="Tear ↓"
            stubAriaLabel="Tear off the class pass stub to check in"
            instructions="Drag the stub down, or press Enter."
            doneMessage="Checked in at 18:24. Keep the main ticket."
            resetMessage="Stub is back on the ticket."
            tearDistance={60}
          />
        </div>
      </div>
    </div>
  );
}
