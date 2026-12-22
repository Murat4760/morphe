"use client";

import BackgroundPaths from "./component";

export default function Demo() {
  return (
    <BackgroundPaths
      count={42}
      spread={0.95}
      angle={-8}
      speed={1.1}
      className="h-full min-h-0 bg-paper p-4 pb-16 text-ink"
    >
      <div className="shelf relative max-w-[236px] p-4 text-center">
        <p className="text-t20 font-semibold leading-snug">
          Coastal fish, lemon oil, warm bread.
        </p>
      </div>
    </BackgroundPaths>
  );
}
