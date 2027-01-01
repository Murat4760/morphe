"use client";

import LostAndFoundShelf from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <LostAndFoundShelf autoDemo />
    </div>
  );
}
