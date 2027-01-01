"use client";

import FlourDustSurface from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-ink text-paper">
      <FlourDustSurface autoDemo density={1.08}>
        <p className="fds-kicker">From the oven</p>
        <h2 className="fds-title">Warm rolls at 18:00</h2>
        <p className="fds-detail">The first batch leaves the oven at six, served with whipped butter.</p>
      </FlourDustSurface>
    </div>
  );
}
