"use client";

import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { ScrollArea } from "./scroll-area";

export interface AppointmentSlot {
  time: string;
  available: boolean;
}

export interface AppointmentPickerProps {
  slots: AppointmentSlot[];
  initialDate?: Date;
  slotLabel?: string;
  className?: string;
  onSelect?: (selection: { date: Date; time: string | null }) => void;
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
});

export default function AppointmentPicker({
  slots,
  initialDate,
  slotLabel = "Available times",
  className,
  onSelect,
}: AppointmentPickerProps) {
  const labelId = useId();
  const [date, setDate] = useState<Date | undefined>(() => initialDate ?? new Date());
  const [time, setTime] = useState<string | null>(null);

  const formattedDate = useMemo(
    () => (date ? dateFormatter.format(date) : "Choose a date"),
    [date],
  );

  const chooseDate = (nextDate: Date | undefined) => {
    setDate(nextDate);
    if (nextDate) onSelect?.({ date: nextDate, time });
  };

  const chooseTime = (nextTime: string) => {
    setTime(nextTime);
    if (date) onSelect?.({ date, time: nextTime });
  };

  return (
    <div className={cn("w-fit rounded-lg border border-border bg-background", className)}>
      <div className="flex max-sm:flex-col">
        <Calendar
          className="p-2 sm:pe-5"
          defaultMonth={initialDate}
          disabled={[{ before: new Date() }]}
          mode="single"
          onSelect={chooseDate}
          selected={date}
          showOutsideDays={false}
        />
        <div className="relative w-full max-sm:h-48 sm:w-44">
          <div className="absolute inset-0 py-4 max-sm:border-t sm:border-l">
            <div className="flex h-full flex-col px-5">
              <p
                className="truncate font-medium text-sm"
                data-slot-label
                id={labelId}
              >
                <span className="sr-only">{slotLabel} for </span>
                {formattedDate}
              </p>
              <ScrollArea className="mt-2 min-h-0 flex-1">
                <div
                  aria-labelledby={labelId}
                  className="grid gap-1.5 pe-2"
                  data-slot-group
                  role="group"
                >
                  {slots.map(({ time: timeSlot, available }) => {
                    const selected = time === timeSlot && available;
                    return (
                      <Button
                        className={cn(
                          "h-8 w-full justify-between shadow-none",
                          selected && "border-primary",
                        )}
                        disabled={!available}
                        key={timeSlot}
                        onClick={() => chooseTime(timeSlot)}
                        type="button"
                        variant={selected ? "default" : "outline"}
                      >
                        <span>{timeSlot}</span>
                        {!available && (
                          <span className="font-medium text-[0.72em] uppercase tracking-wide">
                            Full
                          </span>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </ScrollArea>
              <div aria-live="polite" className="sr-only">
                {time && date
                  ? `Selected time: ${time}, ${formattedDate}`
                  : "No time selected"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
