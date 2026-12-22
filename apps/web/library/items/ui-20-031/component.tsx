"use client";

import { useId, type SelectHTMLAttributes } from "react";

export interface PickupSelectOption {
  value: string;
  label: string;
}

export interface PickupSelectGroup {
  label: string;
  options: readonly PickupSelectOption[];
}

export interface GroupedPickupSelectorProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  groups: readonly PickupSelectGroup[];
  placeholder?: string;
  labelClassName?: string;
}

export default function GroupedPickupSelector({
  label,
  groups,
  placeholder = "Please select",
  labelClassName = "",
  className = "",
  id,
  name,
  ...props
}: GroupedPickupSelectorProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <label htmlFor={selectId} className={labelClassName}>
      <span className="text-sm font-medium text-gray-700">{label}</span>

      <select
        name={name}
        id={selectId}
        className={`mt-0.5 w-full rounded-lg border-gray-300 sm:text-sm border min-h-11 bg-white px-3 py-2 text-gray-900 ${className}`}
        {...props}
      >
        <option value="">{placeholder}</option>

        {groups.map((group) => (
          <optgroup label={group.label} key={group.label}>
            {group.options.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
