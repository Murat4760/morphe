"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import EventBudgetEstimate, { type MenuLevelRate, type RoomRate } from "./component";

const menuLevels: MenuLevelRate[] = [
  { id: "set", label: "Set", perGuestMin: 38, perGuestMax: 46 },
  { id: "seasonal", label: "Seasonal", perGuestMin: 52, perGuestMax: 64 },
  { id: "chef", label: "Chef", perGuestMin: 74, perGuestMax: 88 },
];

const rooms: RoomRate[] = [
  { id: "dining", label: "Dining", feeMin: 180, feeMax: 260 },
  { id: "terrace", label: "Terrace", feeMin: 120, feeMax: 190 },
  { id: "counter", label: "Counter", feeMin: 90, feeMax: 140 },
];

export default function Demo() {
  const [guests, setGuests] = useState(24);
  const timerRef = useRef(0);

  const clearAuto = useCallback(() => {
    if (!timerRef.current) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = 0;
  }, []);

  useEffect(() => {
    timerRef.current = window.setTimeout(() => setGuests(32), 520);
    return clearAuto;
  }, [clearAuto]);

  return (
    <div className="h-full w-full overflow-hidden pb-[18%]" onPointerDownCapture={clearAuto} onKeyDownCapture={clearAuto}>
      <EventBudgetEstimate
        menuLevels={menuLevels}
        rooms={rooms}
        guests={guests}
        defaultBudget={2000}
        defaultMenuLevel="seasonal"
        defaultRoom="dining"
        minGuests={8}
        maxGuests={60}
        minBudget={500}
        maxBudget={3000}
        title="Event budget"
        onGuestsChange={setGuests}
      />
    </div>
  );
}
