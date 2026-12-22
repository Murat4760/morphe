"use client";

import { useId } from "react";
import { useCharacterLimit } from "./use-character-limit";
import { Label } from "./label";
import { Textarea } from "./textarea";

export interface RequestCharacterBudgetProps {
  label?: string;
  maxLength?: number;
  initialValue?: string;
  name?: string;
  rows?: number;
  className?: string;
  textareaClassName?: string;
}

export default function Component({
  label = "Textarea with characters left",
  maxLength = 180,
  initialValue = "",
  name,
  rows,
  className,
  textareaClassName,
}: RequestCharacterBudgetProps) {
  const id = useId();
  const {
    value,
    characterCount,
    handleChange,
    maxLength: limit,
  } = useCharacterLimit({ maxLength, initialValue });

  return (
    <div className={className ? `${className} *:not-first:mt-2` : "*:not-first:mt-2"}>
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        aria-describedby={`${id}-description`}
        autoComplete="off"
        className={textareaClassName}
        id={id}
        maxLength={maxLength}
        name={name}
        onChange={handleChange}
        rows={rows}
        value={value}
      />
      <p
        aria-live="polite"
        className="mt-2 text-right text-muted-foreground text-xs"
        id={`${id}-description`}
        role="status"
      >
        <span className="tabular-nums">{limit - characterCount}</span>{" "}
        characters left
      </p>
    </div>
  );
}
