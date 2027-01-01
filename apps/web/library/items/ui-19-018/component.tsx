"use client";

import { getLocalTimeZone, today } from "@internationalized/date";
import { CalendarIcon } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Button,
  DatePicker,
  Dialog,
  Group,
  Label,
  Popover,
  type DateValue,
} from "react-aria-components";

import { Calendar } from "./calendar-rac";
import { DateInput } from "./datefield-rac";
import "./typed-date-picker.css";

export type TypedDatePickerProps = {
  label?: string;
  description?: string;
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  onChange?: (value: DateValue | null) => void;
  minValue?: DateValue;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  popoverPlacement?: "bottom" | "top";
  name?: string;
  className?: string;
};

export default function TypedDatePicker({
  label = "Booking date",
  description,
  value,
  defaultValue = null,
  onChange,
  minValue,
  isOpen,
  defaultOpen,
  onOpenChange,
  popoverPlacement = "bottom",
  name,
  className = "",
}: TypedDatePickerProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const anchorRef = useRef<HTMLDivElement>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
  const [innerValue, setInnerValue] = useState<DateValue | null>(defaultValue);
  const fallbackMin = useMemo(() => today(getLocalTimeZone()), []);
  const minimum = minValue ?? fallbackMin;
  const current = value === undefined ? innerValue : value;
  const beforeMinimum = Boolean(current && current.compare(minimum) < 0);
  const message = beforeMinimum
    ? "Choose today or a later date."
    : description ?? "Type a date or use the calendar. Past days are unavailable.";

  useEffect(() => {
    setPortalContainer(anchorRef.current);
  }, []);

  const changeValue = (next: DateValue | null) => {
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  return (
    <DatePicker
      className={`tdp *:not-first:mt-2 ${className}`.trim()}
      defaultOpen={defaultOpen}
      isOpen={isOpen}
      minValue={minimum}
      name={name}
      onChange={changeValue}
      onOpenChange={onOpenChange}
      validationBehavior="aria"
      value={current}
    >
      <Label className="tdp-label">{label}</Label>
      <div className="tdp-input-anchor" ref={anchorRef}>
        <div className="flex">
          <Group className="w-full">
            <DateInput aria-describedby={messageId} className="pe-11" />
          </Group>
          <Button
            aria-label="Open calendar"
            className="z-10 -ms-11 -me-px flex min-h-11 w-11 items-center justify-center rounded-e-md text-muted-foreground/80 outline-none transition-[color,box-shadow] hover:text-foreground data-focus-visible:border-ring data-focus-visible:ring-[3px] data-focus-visible:ring-ring/50"
          >
            <CalendarIcon aria-hidden="true" size={16} />
          </Button>
        </div>
      </div>
      <Popover
        className={`tdp-popover tdp-popover-${popoverPlacement} z-50 rounded-lg border bg-background text-popover-foreground shadow-lg outline-hidden`}
        offset={4}
        placement={popoverPlacement}
        UNSTABLE_portalContainer={portalContainer ?? undefined}
      >
        <Dialog className="max-h-[inherit] overflow-auto p-2">
          <Calendar />
        </Dialog>
      </Popover>
      <p aria-live="polite" className={`tdp-message ${beforeMinimum ? "tdp-message-error" : ""}`} id={messageId}>
        {message}
      </p>
    </DatePicker>
  );
}
