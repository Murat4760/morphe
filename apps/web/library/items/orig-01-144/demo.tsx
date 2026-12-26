"use client";

import ReturningGuestDots from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <ReturningGuestDots returned={38} total={100} />
    </div>
  );
}
