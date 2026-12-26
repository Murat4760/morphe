"use client";

import PosterStackHeading from "./component";

const lines = ["Slow fire", "Sunday roast", "from noon"];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "20%" }}>
      <PosterStackHeading lines={lines} as="h1" />
    </div>
  );
}
