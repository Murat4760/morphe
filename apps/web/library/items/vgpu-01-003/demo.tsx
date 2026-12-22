"use client";

import HoneyPour from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <HoneyPour rate={1.15} />
      <div className="pointer-events-none absolute inset-x-0 top-0 p-[5.5cqw]">
        <div className="shelf max-w-[44cqw] p-[3.4cqw]">
          <h2 className="display text-[5.8cqw] leading-none">Honey pancakes</h2>
          <p className="mt-[2.5cqw] text-[3.5cqw] font-semibold leading-snug text-steel">
            Buttermilk, butter, warm honey. <span className="font-mono text-ink">£8.50</span>
          </p>
        </div>
      </div>
    </div>
  );
}
