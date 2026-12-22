"use client";

import ComfortControls from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2.5%] text-ink">
      <section className="shelf w-[94cqw] p-[1.7cqw] text-[clamp(11px,3.8cqw,22px)]" aria-label="Comfort controls demo">
        <ComfortControls storageKey="morphe-comfort-demo" defaultTextSize="large">
          <nav className="comfort-controls__sample-nav" aria-label="Sample navigation">
            <span>Menu</span>
            <span>Booking</span>
            <span>Hours</span>
          </nav>
          <footer className="comfort-controls__note">
            <span className="comfort-controls__pulse" aria-hidden="true" />
            Kitchen open until 22:00
          </footer>
        </ComfortControls>
      </section>
    </div>
  );
}
