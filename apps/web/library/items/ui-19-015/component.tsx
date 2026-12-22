"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Checkbox } from "./checkbox";
import { Input } from "./input";
import { Label } from "./label";

type CheckedState = boolean | "indeterminate";

type ExpandableDetailCheckboxProps = {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: CheckedState) => void;
  label?: string;
  description?: string;
  inputLabel?: string;
  placeholder?: string;
  name?: string;
  autoComplete?: string;
  focusInputOnCheck?: boolean;
};

export default function Component({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  label = "Checkbox with expansion",
  description = "You can use this checkbox with a label and a description.",
  inputLabel = "Additional information",
  placeholder = "Enter details",
  name,
  autoComplete,
  focusInputOnCheck = true,
}: ExpandableDetailCheckboxProps) {
  const checkboxId = useId();
  const labelId = useId();
  const inputId = useId();
  const regionId = useId();
  const [internalChecked, setInternalChecked] = useState<CheckedState>(defaultChecked);
  const inputRef = useRef<HTMLInputElement>(null);
  const checked = controlledChecked ?? internalChecked;

  const setChecked = (next: CheckedState) => {
    if (controlledChecked === undefined) setInternalChecked(next);
    onCheckedChange?.(next);
  };

  useEffect(() => {
    if (checked === true && focusInputOnCheck && inputRef.current) {
      inputRef.current.focus();
    }
  }, [checked, focusInputOnCheck]);

  return (
    <div>
      <div className="flex items-start gap-2">
        <Checkbox
          aria-controls={regionId}
          aria-describedby={`${checkboxId}-description`}
          checked={checked}
          className="mt-3.5"
          id={checkboxId}
          onCheckedChange={setChecked}
        />
        <div className="grow">
          <div className="grid">
            <Label className="flex min-h-11 items-center" htmlFor={checkboxId} id={labelId}>
              {label}
            </Label>
            <p
              className="text-muted-foreground text-xs"
              id={`${checkboxId}-description`}
            >
              {description}
            </p>
          </div>
          {/* Expandable field */}
          <div
            aria-labelledby={labelId}
            className="grid transition-[grid-template-rows,opacity] ease-in-out data-[state=collapsed]:grid-rows-[0fr] data-[state=expanded]:grid-rows-[1fr] data-[state=collapsed]:opacity-0 data-[state=expanded]:opacity-100 motion-reduce:transition-none"
            data-state={checked ? "expanded" : "collapsed"}
            id={regionId}
            role="region"
          >
            <div className="pointer-events-none -m-2 overflow-hidden p-2">
              <div className="pointer-events-auto mt-2">
                <Label className="mb-1 block text-xs leading-4" htmlFor={inputId}>
                  {inputLabel}
                </Label>
                <Input
                  autoComplete={autoComplete}
                  className="min-h-11"
                  disabled={!checked}
                  id={inputId}
                  name={name}
                  placeholder={placeholder}
                  ref={inputRef}
                  type="text"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
