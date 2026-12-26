"use client";

import TableWishesRanker from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper" style={{ boxSizing: "border-box", padding: "1.5%", paddingBottom: "max(58px, 21%)" }}>
      <TableWishesRanker autoDemo />
    </div>
  );
}
