"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Label } from "./label";
import { Slider } from "./slider";

const defaultLabels = ["Awful", "Poor", "Okay", "Good", "Amazing"];

export interface ServiceSentimentScaleProps {
  question?: string;
  labels?: readonly string[];
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  className?: string;
}

export default function ServiceSentimentScale({
  question = "Rate your experience",
  labels = defaultLabels,
  value,
  defaultValue = [3],
  onValueChange,
  className,
}: ServiceSentimentScaleProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const current = value ?? innerValue;
  const index = Math.min(labels.length, Math.max(1, current[0] ?? 1)) - 1;

  const changeValue = (next: number[]) => {
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label className="leading-6">{question}</Label>
        <span className="font-medium text-sm">{labels[index]}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-2xl">
          {labels[0]}
        </span>
        <Slider
          aria-label={question}
          aria-valuetext={labels[index]}
          max={5}
          min={1}
          onValueChange={changeValue}
          value={current}
        />
        <span className="text-2xl">
          {labels[labels.length - 1]}
        </span>
      </div>
    </div>
  );
}
