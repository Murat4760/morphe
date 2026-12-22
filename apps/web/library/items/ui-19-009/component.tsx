"use client";

import { RotateCcwIcon } from "lucide-react";
import { useSliderWithInput } from "./use-slider-with-input";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
import { Slider } from "./slider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip";

export interface CustomBlendAdjustmentProps {
  label?: string;
  inputLabel?: string;
  resetLabel?: string;
  minValue?: number;
  maxValue?: number;
  initialValue?: number[];
  defaultValue?: number[];
  className?: string;
  onValueChange?: (value: number[]) => void;
}

export default function CustomBlendAdjustment({
  label = "Extra espresso scoops",
  inputLabel = "Enter scoops",
  resetLabel = "Reset to original",
  minValue = 0,
  maxValue = 2,
  initialValue = [1.25],
  defaultValue = [1],
  className,
  onValueChange,
}: CustomBlendAdjustmentProps) {
  const {
    sliderValue,
    inputValues,
    validateAndUpdateValue,
    handleInputChange,
    handleSliderChange,
    resetToDefault,
    showReset,
  } = useSliderWithInput({ defaultValue, initialValue, maxValue, minValue });

  const changeSlider = (value: number[]) => {
    handleSliderChange(value);
    onValueChange?.(value);
  };

  const validateInput = (rawValue: string, index: number) => {
    validateAndUpdateValue(rawValue, index);
    let nextValue = sliderValue[index] ?? minValue;
    if (rawValue !== "" && rawValue !== "-") {
      const parsed = Number.parseFloat(rawValue);
      if (Number.isNaN(parsed)) return;
      nextValue = Math.min(maxValue, Math.max(minValue, parsed));
    } else {
      nextValue = 0;
    }
    if (sliderValue.length > 1) {
      if (index === 0) nextValue = Math.min(nextValue, sliderValue[1]);
      else nextValue = Math.max(nextValue, sliderValue[0]);
    }
    const nextValues = [...sliderValue];
    nextValues[index] = nextValue;
    onValueChange?.(nextValues);
  };

  const reset = () => {
    resetToDefault();
    onValueChange?.(defaultValue);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  aria-label={resetLabel}
                  className={cn(
                    "size-7 transition-opacity",
                    showReset ? "opacity-100" : "pointer-events-none opacity-0 disabled:!opacity-0",
                  )}
                  disabled={!showReset}
                  onClick={reset}
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  <RotateCcwIcon aria-hidden="true" size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="px-2 py-1 text-xs">
                {resetLabel}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Input
            aria-label={inputLabel}
            className="h-7 w-12 px-2 py-0"
            inputMode="decimal"
            onBlur={() => validateInput(inputValues[0] ?? "", 0)}
            onChange={(e) => handleInputChange(e, 0)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                validateInput(inputValues[0] ?? "", 0);
              }
            }}
            type="text"
            value={inputValues[0]}
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Slider
          aria-label={label}
          className="grow"
          max={maxValue}
          min={minValue}
          onValueChange={changeSlider}
          step={0.01}
          value={sliderValue}
        />
      </div>
    </div>
  );
}
