"use client";

import { useId } from "react";
import { Input } from "./input";
import { Label } from "./label";
import { SelectNative } from "./select-native";

export interface QuantityUnitPairProps {
  label?: string;
  inputName?: string;
  selectName?: string;
  selectLabel?: string;
  defaultQuantity?: number;
  units?: string[];
}

export default function QuantityUnitPair({
  label = "Quantity and unit",
  inputName = "quantity",
  selectName = "unit",
  selectLabel = "Unit",
  defaultQuantity = 2,
  units = ["pieces", "trays"],
}: QuantityUnitPairProps) {
  const id = useId();
  return (
    <div className="*:not-first:mt-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex rounded-md shadow-xs">
        <Input
          autoComplete="off"
          className="-me-px h-11 rounded-e-none shadow-none focus-visible:z-10"
          defaultValue={defaultQuantity}
          id={id}
          inputMode="numeric"
          min={1}
          name={inputName}
          type="number"
        />
        <SelectNative
          aria-label={selectLabel}
          className="h-11 w-fit rounded-s-none text-muted-foreground shadow-none hover:text-foreground"
          defaultValue={units[0]}
          name={selectName}
        >
          {units.map((unit) => (
            <option key={unit}>{unit}</option>
          ))}
        </SelectNative>
      </div>
    </div>
  );
}
