"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

import "./delivery-area-check.css";

export type DeliveryDistrict = {
  id: string;
  name: string;
  served: boolean;
  fee?: number;
  minimum?: number;
  pickupPoint?: string;
  pickupDetail?: string;
};

type DeliveryResult =
  | { kind: "served" | "outside"; district: DeliveryDistrict }
  | { kind: "unknown"; query: string };

type DeliveryAreaCheckProps = {
  districts: DeliveryDistrict[];
  currency?: string;
  defaultDistrictId?: string;
  label?: string;
  className?: string;
  onCheck?: (result: DeliveryResult) => void;
};

const normalise = (value: string) =>
  value
    .trim()
    .toLocaleLowerCase("en-GB")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function resultKey(result: DeliveryResult | null) {
  if (!result) return "empty";
  if (result.kind === "unknown") return `unknown-${result.query}`;
  return `${result.kind}-${result.district.id}`;
}

export default function DeliveryAreaCheck({
  districts,
  currency = "GBP",
  defaultDistrictId,
  label = "District",
  className = "",
  onCheck,
}: DeliveryAreaCheckProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const activeOptionRef = useRef<HTMLLIElement>(null);
  const defaultDistrict = districts.find((district) => district.id === defaultDistrictId) ?? null;
  const [query, setQuery] = useState(() => defaultDistrict?.name ?? "");
  const [result, setResult] = useState<DeliveryResult | null>(() =>
    defaultDistrict ? { kind: defaultDistrict.served ? "served" : "outside", district: defaultDistrict } : null,
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const filtered = useMemo(() => {
    const needle = normalise(query);
    if (!needle) return districts;
    if (result?.kind !== "unknown" && result && normalise(result.district.name) === needle) return districts;
    return districts.filter((district) => normalise(district.name).includes(needle));
  }, [districts, query, result]);

  useEffect(() => {
    if (activeIndex >= filtered.length) setActiveIndex(filtered.length - 1);
  }, [activeIndex, filtered.length]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const listbox = listboxRef.current;
    const option = activeOptionRef.current;
    if (!listbox || !option) return;
    const optionTop = option.offsetTop;
    const optionBottom = optionTop + option.offsetHeight;
    if (optionTop < listbox.scrollTop) listbox.scrollTop = optionTop;
    else if (optionBottom > listbox.scrollTop + listbox.clientHeight) {
      listbox.scrollTop = optionBottom - listbox.clientHeight;
    }
  }, [activeIndex, open]);

  const money = (value: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(value);

  const tell = (next: DeliveryResult) => {
    setResult(next);
    onCheck?.(next);
  };

  const chooseDistrict = (district: DeliveryDistrict) => {
    setQuery(district.name);
    tell({ kind: district.served ? "served" : "outside", district });
    setOpen(false);
    setActiveIndex(-1);
  };

  const checkQuery = () => {
    const needle = normalise(query);
    const exact = districts.find((district) => normalise(district.name) === needle);
    const only = filtered.length === 1 ? filtered[0] : undefined;
    const district = exact ?? only;
    if (district) {
      chooseDistrict(district);
      return;
    }
    tell({ kind: "unknown", query: query.trim() });
    setOpen(false);
    setActiveIndex(-1);
  };

  const moveActive = (step: number) => {
    if (!filtered.length) {
      setOpen(true);
      setActiveIndex(-1);
      return;
    }
    setOpen(true);
    setActiveIndex((current) => {
      if (current < 0) return step > 0 ? 0 : filtered.length - 1;
      return (current + step + filtered.length) % filtered.length;
    });
  };

  const activeOption = activeIndex >= 0 && activeIndex < filtered.length ? filtered[activeIndex] : null;

  return (
    <div
      ref={rootRef}
      className={`delivery-area-check ${className}`.trim()}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <div className="delivery-area-check__label-row">
        <label className="delivery-area-check__label" htmlFor={`${id}-input`}>
          {label}
        </label>
        <span className="delivery-area-check__sample">Sample zones</span>
      </div>

      <div className="delivery-area-check__entry">
        <div className="delivery-area-check__combo">
          <input
            id={`${id}-input`}
            name="district"
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={`${id}-listbox`}
            aria-activedescendant={activeOption ? `${id}-option-${activeOption.id}` : undefined}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            value={query}
            placeholder="Type a district…"
            className="delivery-area-check__input"
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                moveActive(1);
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                moveActive(-1);
              } else if (event.key === "Home" && open) {
                event.preventDefault();
                setActiveIndex(filtered.length ? 0 : -1);
              } else if (event.key === "End" && open) {
                event.preventDefault();
                setActiveIndex(filtered.length ? filtered.length - 1 : -1);
              } else if (event.key === "Enter") {
                event.preventDefault();
                if (open && activeOption) chooseDistrict(activeOption);
                else checkQuery();
              } else if (event.key === "Escape" && open) {
                event.preventDefault();
                setOpen(false);
                setActiveIndex(-1);
              }
            }}
          />
          {open && (
            <ul ref={listboxRef} className="delivery-area-check__listbox" id={`${id}-listbox`} role="listbox" aria-label="District suggestions">
              {filtered.length ? (
                filtered.map((district, index) => (
                  <li
                    key={district.id}
                    id={`${id}-option-${district.id}`}
                    role="option"
                    aria-selected={result?.kind !== "unknown" && result?.district.id === district.id}
                    ref={index === activeIndex ? activeOptionRef : undefined}
                    className="delivery-area-check__option"
                    data-active={index === activeIndex || undefined}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => chooseDistrict(district)}
                  >
                    <span className="delivery-area-check__option-name">{district.name}</span>
                    <span className="delivery-area-check__option-state">{district.served ? "Delivery" : "Pickup"}</span>
                  </li>
                ))
              ) : (
                <li className="delivery-area-check__option delivery-area-check__option--empty" role="option" aria-disabled="true">
                  No sample district found
                </li>
              )}
            </ul>
          )}
        </div>
        <button type="button" className="delivery-area-check__button" onClick={checkQuery}>
          Check
        </button>
      </div>

      <div className="delivery-area-check__result" role="status" aria-live="polite">
        {!result && (
          <div className="delivery-area-check__answer" key="empty">
            <strong>Choose a district.</strong>
            <span>Type a name or pick a suggestion.</span>
          </div>
        )}
        {result?.kind === "served" && (
          <div className="delivery-area-check__answer" key={resultKey(result)} data-tone="served">
            <strong>{result.district.name} is in the delivery area.</strong>
            <span>
              {typeof result.district.fee === "number" ? money(result.district.fee) : "Delivery"} delivery
              {typeof result.district.minimum === "number" ? ` · ${money(result.district.minimum)} minimum` : ""}
            </span>
          </div>
        )}
        {result?.kind === "outside" && (
          <div className="delivery-area-check__answer" key={resultKey(result)} data-tone="outside">
            <strong>{result.district.name} is outside the delivery area.</strong>
            <span>
              {result.district.pickupPoint ? `Nearest pickup: ${result.district.pickupPoint}` : "Pickup is available at the counter"}
              {result.district.pickupDetail ? ` · ${result.district.pickupDetail}` : ""}
            </span>
          </div>
        )}
        {result?.kind === "unknown" && (
          <div className="delivery-area-check__answer" key={resultKey(result)} data-tone="unknown">
            <strong>No sample match{result.query ? ` for “${result.query}”` : ""}.</strong>
            <span>Pick one of the listed districts.</span>
          </div>
        )}
      </div>
    </div>
  );
}
