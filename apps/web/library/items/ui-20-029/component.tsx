"use client";

import { useId, useMemo, useState } from "react";

export interface DisclosureFilterOption {
  id: string;
  label: string;
  defaultChecked?: boolean;
}

export interface DisclosureFiltersProps {
  availabilityTitle: string;
  options: DisclosureFilterOption[];
  priceTitle: string;
  minPrice: number;
  maxPrice: number;
  currency?: string;
  defaultOpen?: "availability" | "price";
  className?: string;
}

export default function DisclosureFilters({
  availabilityTitle,
  options,
  priceTitle,
  minPrice,
  maxPrice,
  currency = "GBP",
  defaultOpen,
  className = "",
}: DisclosureFiltersProps) {
  const baseId = useId();
  const [openSections, setOpenSections] = useState({
    availability: defaultOpen === "availability",
    price: defaultOpen === "price",
  });
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(options.map((option) => [option.id, Boolean(option.defaultChecked)])),
  );
  const [minimum, setMinimum] = useState(String(minPrice));
  const [maximum, setMaximum] = useState(String(maxPrice));

  const money = useMemo(
    () => new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }),
    [currency],
  );
  const selected = options.filter((option) => checked[option.id]).length;
  const maximumNumber = Number(maximum);
  const hasMaximum = maximum.trim() !== "" && Number.isFinite(maximumNumber);

  const toggleSection = (section: "availability" | "price") => (event: React.SyntheticEvent<HTMLDetailsElement>) => {
    const open = event.currentTarget.open;
    setOpenSections((current) => ({ ...current, [section]: open }));
  };

  const resetOptions = () => {
    setChecked(Object.fromEntries(options.map((option) => [option.id, false])));
  };

  const resetPrice = () => {
    setMinimum(String(minPrice));
    setMaximum(String(maxPrice));
  };

  return (
    <div className={`space-y-4 ${className}`} data-disclosure-filters>
      <details
        className="group relative overflow-hidden rounded border border-gray-300 shadow-sm"
        data-filter-section="availability"
        open={openSections.availability}
        onToggle={toggleSection("availability")}
      >
        <summary className="flex items-center justify-between gap-2 p-3 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden">
          <span className="text-sm font-medium">{availabilityTitle}</span>

          <span className="transition-transform group-open:-rotate-180">
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 8.25l-7.5 7.5-7.5-7.5"
              />
            </svg>
          </span>
        </summary>

        <div className="divide-y divide-gray-300 border-t border-gray-300 bg-white">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-sm text-gray-700" data-filter-count>{selected} Selected</span>

            <button
              type="button"
              className="min-h-11 px-2 text-sm text-gray-700 underline transition-colors hover:text-gray-900"
              data-filter-reset="options"
              onClick={resetOptions}
            >
              Reset
            </button>
          </div>

          <fieldset className="p-3">
            <legend className="sr-only">{availabilityTitle} options</legend>

            <div className="flex flex-col items-start gap-3">
              {options.map((option, index) => {
                const inputId = `${baseId}-option-${index}`;
                return (
                  <label key={option.id} htmlFor={inputId} className="inline-flex min-h-11 items-center gap-3" data-filter-option>
                    <input
                      type="checkbox"
                      className="size-5 rounded border-gray-300 shadow-sm"
                      id={inputId}
                      name="availability"
                      value={option.id}
                      checked={Boolean(checked[option.id])}
                      onChange={(event) =>
                        setChecked((current) => ({ ...current, [option.id]: event.target.checked }))
                      }
                    />

                    <span className="text-sm font-medium text-gray-700">{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>
      </details>

      <details
        className="group relative overflow-hidden rounded border border-gray-300 shadow-sm"
        data-filter-section="price"
        open={openSections.price}
        onToggle={toggleSection("price")}
      >
        <summary className="flex items-center justify-between gap-2 p-3 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden">
          <span className="text-sm font-medium">{priceTitle}</span>

          <span className="transition-transform group-open:-rotate-180">
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 8.25l-7.5 7.5-7.5-7.5"
              />
            </svg>
          </span>
        </summary>

        <div className="divide-y divide-gray-300 border-t border-gray-300 bg-white">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-sm text-gray-700" data-filter-price-copy>
              {hasMaximum ? `Max price is ${money.format(maximumNumber)}` : "No maximum price"}
            </span>

            <button
              type="button"
              className="min-h-11 px-2 text-sm text-gray-700 underline transition-colors hover:text-gray-900"
              data-filter-reset="price"
              onClick={resetPrice}
            >
              Reset
            </button>
          </div>

          <div className="flex items-center gap-3 p-3">
            <label htmlFor={`${baseId}-min-price`}>
              <span className="text-sm text-gray-700">Min</span>

              <input
                type="number"
                id={`${baseId}-min-price`}
                name="minPrice"
                autoComplete="off"
                inputMode="decimal"
                min={0}
                value={minimum}
                onChange={(event) => setMinimum(event.target.value)}
                className="mt-0.5 min-h-11 w-full rounded border-gray-300 shadow-sm sm:text-sm"
              />
            </label>

            <label htmlFor={`${baseId}-max-price`}>
              <span className="text-sm text-gray-700">Max</span>

              <input
                type="number"
                id={`${baseId}-max-price`}
                name="maxPrice"
                autoComplete="off"
                inputMode="decimal"
                min={0}
                value={maximum}
                onChange={(event) => setMaximum(event.target.value)}
                className="mt-0.5 min-h-11 w-full rounded border-gray-300 shadow-sm sm:text-sm"
              />
            </label>
          </div>
        </div>
      </details>
    </div>
  );
}
