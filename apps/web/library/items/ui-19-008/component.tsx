"use client";

import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Label } from "./label";
import { Slider } from "./slider";

export type PriceRangeValue = [number, number];

export interface TwoEndedPriceRangeProps {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: PriceRangeValue;
  value?: PriceRangeValue;
  onValueChange?: (value: PriceRangeValue) => void;
  currency?: string;
  locale?: string;
  minPriceLabel?: string;
  maxPriceLabel?: string;
  className?: string;
}

export default function TwoEndedPriceRange({
  label,
  min = 0,
  max = 100,
  step = 1,
  defaultValue = [25, 75],
  value,
  onValueChange,
  currency = "GBP",
  locale = "en-GB",
  minPriceLabel = "Minimum price",
  maxPriceLabel = "Maximum price",
  className,
}: TwoEndedPriceRangeProps) {
  const labelId = useId();
  const [inner, setInner] = useState<PriceRangeValue>(defaultValue);
  const current = value ?? inner;
  const money = useMemo(
    () => new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }),
    [currency, locale],
  );

  const changeValue = (nextValue: number[]) => {
    const next: PriceRangeValue = [nextValue[0] ?? min, nextValue[1] ?? max];
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label className="leading-6" id={labelId}>{label}</Label>
        <output className="font-medium text-sm tabular-nums">
          {money.format(current[0])} – {money.format(current[1])}
        </output>
      </div>
      <Slider
        aria-labelledby={labelId}
        max={max}
        min={min}
        onValueChange={changeValue}
        step={step}
        thumbLabels={[minPriceLabel, maxPriceLabel]}
        value={current}
      />
    </div>
  );
}
