"use client";

import { useId, useState, type CSSProperties } from "react";

import "./catering-box-lid.css";

export type CateringCompartment = {
  id: string;
  label: string;
  contents: string[];
};

export type CateringBoxSize = {
  id: string;
  label: string;
  feeds: number;
  price: string;
  columns?: number;
  width?: number;
  depth?: number;
  compartments: CateringCompartment[];
};

type CateringBoxLidProps = {
  sizes: CateringBoxSize[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedIdChange?: (id: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

export default function CateringBoxLid({
  sizes,
  selectedId,
  defaultSelectedId,
  onSelectedIdChange,
  open,
  defaultOpen = false,
  onOpenChange,
  className = "",
}: CateringBoxLidProps) {
  const radioName = useId();
  const insideId = useId();
  const [innerSelected, setInnerSelected] = useState(defaultSelectedId ?? sizes[0]?.id ?? "");
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const requestedId = selectedId ?? innerSelected;
  const selected = sizes.find((size) => size.id === requestedId) ?? sizes[0];
  const isOpen = open ?? innerOpen;

  if (!selected) {
    return (
      <section className={`cbl ${className}`.trim()} aria-label="Catering box">
        <p className="cbl-empty">No catering boxes are listed.</p>
      </section>
    );
  }

  const choose = (id: string) => {
    if (selectedId === undefined) setInnerSelected(id);
    onSelectedIdChange?.(id);
  };

  const setOpen = (next: boolean) => {
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const count = selected.compartments.length;
  const columns = Math.max(1, Math.min(3, selected.columns ?? Math.ceil(Math.sqrt(count))));
  const width = selected.width ?? (count <= 2 ? 42 : count <= 4 ? 50 : 58);
  const depth = selected.depth ?? (count <= 2 ? 15 : count <= 4 ? 17 : 19);
  const boxStyle = {
    "--cbl-w": `${width}cqw`,
    "--cbl-d": `${depth}cqw`,
  } as CSSProperties;

  return (
    <section className={`cbl ${className}`.trim()} aria-label="Catering box lid">
      <div className="cbl-shell">
        <div className="cbl-controls">
          <div className="cbl-sizes" role="radiogroup" aria-label="Choose a catering box size">
            {sizes.map((size) => (
              <label className="cbl-size" key={size.id}>
                <input
                  type="radio"
                  name={radioName}
                  value={size.id}
                  checked={size.id === selected.id}
                  onChange={() => choose(size.id)}
                />
                <span>{size.label}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            className="cbl-toggle"
            aria-expanded={isOpen}
            aria-controls={insideId}
            onClick={() => setOpen(!isOpen)}
          >
            {isOpen ? "Close lid" : "Open lid"}
          </button>
        </div>

        <div className="cbl-stage">
          <div className="cbl-scene">
            <div className="cbl-shadow" aria-hidden="true" />
            <div
              className="cbl-box"
              data-open={isOpen ? "true" : "false"}
              style={boxStyle}
            >
              <div className="cbl-wall cbl-wall-back" aria-hidden="true" />
              <div className="cbl-wall cbl-wall-left" aria-hidden="true" />
              <div className="cbl-wall cbl-wall-right" aria-hidden="true" />
              <div className="cbl-wall cbl-wall-front" aria-hidden="true" />
              <div
                className="cbl-inside"
                id={insideId}
                role="group"
                aria-label={`${selected.label} box compartments`}
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
              >
                {selected.compartments.map((compartment) => (
                  <div className="cbl-cell" key={compartment.id}>
                    <span>{compartment.label}</span>
                  </div>
                ))}
              </div>
              <div className="cbl-rim" aria-hidden="true" />
              <div className="cbl-lid" aria-hidden="true">
                <span className="cbl-lid-lines" />
              </div>
            </div>
          </div>
        </div>

        <ul className="cbl-contents" aria-label={`${selected.label} box contents`}>
          <li className="cbl-content cbl-content-summary">
            <strong>Feeds {selected.feeds}</strong>
            <span>{selected.price}</span>
          </li>
          {selected.compartments.map((compartment) => (
            <li className="cbl-content" key={compartment.id}>
              <strong>{compartment.label}</strong>
              <span>{compartment.contents.join(", ")}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
