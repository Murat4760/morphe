"use client";

import BakingTrayCount from "./component";

export default function Demo() {
  return (
    <div className="box-border h-full w-full overflow-hidden bg-paper pb-[max(58px,21%)] text-ink">
      <BakingTrayCount count={5} initialCount={12} title="Milk buns" updatedAt="today at 14:20" />
    </div>
  );
}
