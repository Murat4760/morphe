"use client";

import BookingNextSteps from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden pb-[18%]">
      <BookingNextSteps
        bookingTime="2027-04-24T19:30:00"
        createdAt="2027-04-20T11:20:00"
        now="2027-04-23T12:05:00"
        bookingLabel="Table for 4, inside"
      />
    </div>
  );
}
