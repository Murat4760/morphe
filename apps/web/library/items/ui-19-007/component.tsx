"use client";

import { useId, useRef, useState } from "react";
import { CircleXIcon } from "lucide-react";
import { cn } from "@/lib/utils";

import { Input } from "./input";
import { Label } from "./label";

export default function Component({
  label = "Input with clear button",
  initialValue = "Click to clear",
  value,
  onValueChange,
  placeholder = "Type text...",
  name,
  autoComplete = "off",
  id,
  className,
  inputClassName,
  clearButtonClassName,
  labelClassName,
}: {
  label?: string;
  initialValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  name?: string;
  autoComplete?: string;
  id?: string;
  className?: string;
  inputClassName?: string;
  clearButtonClassName?: string;
  labelClassName?: string;
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalValue, setInternalValue] = useState<string>(initialValue);
  const inputValue = value ?? internalValue;

  const changeValue = (nextValue: string) => {
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
  };

  const handleClearInput = () => {
    changeValue("");
    inputRef.current?.focus();
  };

  return (
    <div className={cn("*:not-first:mt-2", className)}>
      <Label htmlFor={inputId} className={labelClassName}>{label}</Label>
      <div className="relative">
        <Input
          id={inputId}
          ref={inputRef}
          className={cn("h-11 pe-11", inputClassName)}
          placeholder={placeholder}
          type="search"
          name={name}
          autoComplete={autoComplete}
          value={inputValue}
          onChange={(e) => changeValue(e.target.value)}
        />
        {inputValue && (
          <button
            type="button"
            className={cn(
              "absolute inset-y-0 end-0 flex h-full w-11 items-center justify-center rounded-e-md text-muted-foreground/80 outline-none transition-[color,box-shadow] hover:text-foreground focus:z-10 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
              clearButtonClassName,
            )}
            aria-label={`Clear ${label}`}
            onClick={handleClearInput}
          >
            <CircleXIcon size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
