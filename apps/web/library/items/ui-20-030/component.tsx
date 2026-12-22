"use client";

import { useId } from "react";

export interface DeliveryChoice {
  id: string;
  label: string;
  price: string;
}

export interface DeliveryChoiceRowsProps {
  legend?: string;
  name?: string;
  options: DeliveryChoice[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

export default function DeliveryChoiceRows({
  legend = "Delivery",
  name,
  options,
  defaultValue,
  value,
  onValueChange,
  className,
}: DeliveryChoiceRowsProps) {
  const reactId = useId();
  const groupName = name ?? `DeliveryOption-${reactId}`;
  const initialValue = defaultValue ?? options[0]?.id;

  return (
    <fieldset className={`space-y-3${className ? ` ${className}` : ""}`}>
      <legend className="sr-only">{legend}</legend>

      {options.map((option) => {
        const inputId = `${reactId}-${option.id}`;
        return (
          <div key={option.id}>
            <label
              htmlFor={inputId}
              className="flex items-center justify-between gap-4 rounded border border-gray-300 bg-white p-3 text-sm font-medium shadow-sm transition-colors hover:bg-gray-50 has-checked:border-blue-600 has-checked:ring-1 has-checked:ring-blue-600"
            >
              <div>
                <p className="text-gray-700">{option.label}</p>

                <p className="text-gray-900">{option.price}</p>
              </div>

              <input
                type="radio"
                name={groupName}
                value={option.id}
                id={inputId}
                className="size-5 border-gray-300"
                checked={value === undefined ? undefined : value === option.id}
                defaultChecked={value === undefined ? initialValue === option.id : undefined}
                onChange={(event) => {
                  if (event.target.checked) onValueChange?.(option.id);
                }}
              />
            </label>
          </div>
        );
      })}
    </fieldset>
  );
}
