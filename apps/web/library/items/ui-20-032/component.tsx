"use client";

import { useState, type ChangeEvent } from "react";

export interface NativeDishSuggestion {
  value: string;
  label?: string;
}

export interface NativeDishSuggestionsProps {
  id?: string;
  name?: string;
  label?: string;
  placeholder?: string;
  options?: readonly NativeDishSuggestion[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  autoComplete?: string;
}

const defaultOptions: NativeDishSuggestion[] = [
  { value: "JM", label: "John Mayer" },
  { value: "SRV", label: "Stevie Ray Vaughn" },
  { value: "JH", label: "Jimi Hendrix" },
  { value: "BBK", label: "B.B King" },
  { value: "AK", label: "Albert King" },
  { value: "BG", label: "Buddy Guy" },
  { value: "EC", label: "Eric Clapton" },
];

export default function NativeDishSuggestions({
  id = "dish-suggestion",
  name,
  label = "Dish",
  placeholder = "Please select",
  options = defaultOptions,
  value,
  defaultValue = "",
  onValueChange,
  autoComplete = "off",
}: NativeDishSuggestionsProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const currentValue = value ?? innerValue;
  const listId = `${id}List`;
  const controlName = name ?? id;

  const change = (event: ChangeEvent<HTMLInputElement>) => {
    if (value === undefined) setInnerValue(event.currentTarget.value);
    onValueChange?.(event.currentTarget.value);
  };

  return (
    <label htmlFor={id} className="@container block">
      <span className="text-sm font-medium text-gray-700"> {label} </span>

      <div className="relative">
        <input
          type="text"
          id={id}
          name={controlName}
          list={listId}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={currentValue}
          onChange={change}
          className="mt-0.5 w-full rounded border-gray-300 pe-8 shadow-sm @sm:text-sm [&::-webkit-calendar-picker-indicator]:opacity-0"
        />

        <span className="absolute inset-y-0 end-0 grid w-8 place-content-center text-gray-700">
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="size-4"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </span>
      </div>

      <datalist id={listId}>
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </datalist>
    </label>
  );
}
