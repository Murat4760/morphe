"use client";

import { Time } from "@internationalized/date";
import { useId, useState } from "react";
import { Label } from "react-aria-components";
import { DateInput, TimeField } from "./datefield-rac";
import "./typed-time-field.css";

export type TypedTimeFieldProps = {
  label?: string;
  openingTime?: Time;
  closingTime?: Time;
  value?: Time | null;
  defaultValue?: Time | null;
  onChange?: (value: Time | null) => void;
  className?: string;
};

function minutesOf(time: Time) {
  return time.hour * 60 + time.minute;
}

function formatTime(time: Time) {
  return `${String(time.hour).padStart(2, "0")}:${String(time.minute).padStart(2, "0")}`;
}

export default function TypedTimeField({
  label = "Booking time",
  openingTime = new Time(12, 0),
  closingTime = new Time(22, 30),
  value,
  defaultValue = new Time(19, 0),
  onChange,
  className = "",
}: TypedTimeFieldProps) {
  const id = useId();
  const [innerValue, setInnerValue] = useState<Time | null>(defaultValue);
  const current = value === undefined ? innerValue : value;
  const openMinutes = minutesOf(openingTime);
  const closeMinutes = minutesOf(closingTime);
  const outsideHours = current !== null && (minutesOf(current) < openMinutes || minutesOf(current) > closeMinutes);
  const messageId = `${id}-message`;

  const changeValue = (next: Time | null) => {
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  return (
    <TimeField
      className={`ttf *:not-first:mt-2 ${className}`.trim()}
      granularity="minute"
      hourCycle={24}
      maxValue={closingTime}
      minValue={openingTime}
      onChange={changeValue}
      validationBehavior="aria"
      value={current}
    >
      <Label className="ttf-label">{label}</Label>
      <DateInput aria-describedby={messageId} className="ttf-input" />
      <p aria-live="polite" className={`ttf-message ${outsideHours ? "ttf-message-error" : ""}`} id={messageId}>
        {outsideHours
          ? `Choose a time between ${formatTime(openingTime)} and ${formatTime(closingTime)}.`
          : `Open daily ${formatTime(openingTime)}-${formatTime(closingTime)}.`}
      </p>
    </TimeField>
  );
}
