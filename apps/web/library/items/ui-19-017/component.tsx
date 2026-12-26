"use client";

import { ChevronDownIcon, PhoneIcon } from "lucide-react";
import type React from "react";
import { useId, useState } from "react";
import * as RPNInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import { cn } from "@/lib/utils";

import { Input } from "./input";
import { Label } from "./label";

type CountryCodePhoneFieldProps = {
  autoComplete?: string;
  defaultCountry?: RPNInput.Country;
  describedBy?: string;
  id?: string;
  invalid?: boolean;
  label?: string;
  name?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  value?: string;
};

export default function Component({
  autoComplete = "tel",
  defaultCountry,
  describedBy,
  id,
  invalid = false,
  label = "Phone number",
  name,
  onChange,
  placeholder = "Enter phone number",
  value,
}: CountryCodePhoneFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [innerValue, setInnerValue] = useState("");
  const controlled = value !== undefined;
  const currentValue = controlled ? value : innerValue;

  const handleChange = (newValue?: RPNInput.Value) => {
    if (!controlled) setInnerValue(newValue ?? "");
    onChange?.(newValue ?? "");
  };

  return (
    <div className="*:not-first:mt-2" dir="ltr">
      <Label htmlFor={inputId}>{label}</Label>
      <RPNInput.default
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        autoComplete={autoComplete}
        className="flex rounded-md shadow-xs"
        countrySelectComponent={CountrySelect}
        defaultCountry={defaultCountry}
        flagComponent={FlagComponent}
        id={inputId}
        inputComponent={PhoneInput}
        international
        name={name}
        onChange={handleChange}
        placeholder={placeholder}
        value={currentValue}
      />
    </div>
  );
}

const PhoneInput = ({ className, ...props }: React.ComponentProps<"input">) => {
  return (
    <Input
      className={cn(
        "-ms-px rounded-s-none shadow-none focus-visible:z-10",
        className,
      )}
      data-slot="phone-input"
      {...props}
    />
  );
};

PhoneInput.displayName = "PhoneInput";

type CountrySelectProps = {
  disabled?: boolean;
  value: RPNInput.Country;
  onChange: (value: RPNInput.Country) => void;
  options: { label: string; value: RPNInput.Country | undefined }[];
};

const CountrySelect = ({
  disabled,
  value,
  onChange,
  options,
}: CountrySelectProps) => {
  const handleSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value as RPNInput.Country);
  };

  return (
    <div data-slot="country-select" className="relative inline-flex items-center self-stretch rounded-s-md border border-input bg-background py-2 ps-3 pe-2 text-muted-foreground outline-none transition-[color,box-shadow] focus-within:z-10 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 hover:bg-accent hover:text-foreground has-disabled:pointer-events-none has-aria-invalid:border-destructive/60 has-disabled:opacity-50 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40">
      <div aria-hidden="true" className="inline-flex items-center gap-1">
        <FlagComponent aria-hidden="true" country={value} countryName={value} />
        <span className="text-muted-foreground/80">
          <ChevronDownIcon aria-hidden="true" size={16} />
        </span>
      </div>
      <select
        aria-label="Select country"
        className="absolute inset-0 text-sm opacity-0"
        disabled={disabled}
        onChange={handleSelect}
        value={value}
      >
        <option key="default" value="">
          Select a country
        </option>
        {options
          .filter((x) => x.value)
          .map((option, i) => (
            <option key={option.value ?? `empty-${i}`} value={option.value}>
              {option.label}{" "}
              {option.value &&
                `+${RPNInput.getCountryCallingCode(option.value)}`}
            </option>
          ))}
      </select>
    </div>
  );
};

const FlagComponent = ({ country, countryName }: RPNInput.FlagProps) => {
  const Flag = flags[country];

  return (
    <span className="w-5 overflow-hidden rounded-sm">
      {Flag ? (
        <Flag title={countryName} />
      ) : (
        <PhoneIcon aria-hidden="true" size={16} />
      )}
    </span>
  );
};
