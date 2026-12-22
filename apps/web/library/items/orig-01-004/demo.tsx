"use client";

import CancellationWindowBar from "./component";

const now = new Date(2027, 5, 14, 16, 0);
const bookingAt = new Date(2027, 5, 15, 19, 30);

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-center px-[4cqw] pb-[20cqw]">
        <CancellationWindowBar
          now={now}
          bookingAt={bookingAt}
          freeCancelHours={12}
          feeAmount={20}
          currency="EUR"
          className="shelf w-full p-[3cqw] text-[5cqw]"
        />
      </div>
    </div>
  );
}
