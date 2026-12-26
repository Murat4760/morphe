"use client";

import SaveContactCard from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden pb-[19%]">
      <SaveContactCard
        venueName="Restaurant"
        phone="020 794 0018"
        address="12 Market Street"
        hours="Mon-Sat, 9 am-10 pm"
      />
    </div>
  );
}
