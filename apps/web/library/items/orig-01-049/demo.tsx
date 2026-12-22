"use client";

import { useEffect } from "react";
import TrayEstimator, { useTrayEstimatorState, type TrayEventRule } from "./component";

const rules: TrayEventRule[] = [
  {
    id: "lunch",
    label: "Family lunch",
    portionsPerGuest: 2,
    dishes: [
      { id: "borek", name: "Börek", share: 0.45 },
      { id: "salad", name: "Chopped salad", share: 0.35 },
      { id: "bread", name: "Flatbread", share: 0.2 },
    ],
  },
  {
    id: "meze",
    label: "Meze night",
    portionsPerGuest: 3,
    dishes: [
      { id: "borek", name: "Börek", share: 0.5 },
      { id: "salad", name: "Chopped salad", share: 0.3 },
      { id: "bread", name: "Flatbread", share: 0.2 },
    ],
  },
  {
    id: "tea",
    label: "Tea gathering",
    portionsPerGuest: 1.5,
    dishes: [
      { id: "borek", name: "Börek", share: 0.35 },
      { id: "salad", name: "Chopped salad", share: 0.2 },
      { id: "baklava", name: "Baklava", share: 0.45 },
    ],
  },
];

export default function Demo() {
  const estimator = useTrayEstimatorState(rules, 12, "lunch");
  const { changeHeadcount, changeEventType } = estimator;

  useEffect(() => {
    const timers = [
      window.setTimeout(() => changeHeadcount(24), 420),
      window.setTimeout(() => changeEventType("meze"), 880),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [changeHeadcount, changeEventType]);

  return (
    <TrayEstimator
      headcount={estimator.headcount}
      eventType={estimator.eventType}
      rules={rules}
      onHeadcountChange={estimator.changeHeadcount}
      onEventTypeChange={estimator.changeEventType}
      traySize={8}
      minGuests={4}
      maxGuests={80}
    />
  );
}
