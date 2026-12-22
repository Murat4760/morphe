"use client";

import "./payment-options.css";

export type PaymentIconKind = "cash" | "card" | "contactless" | "meal-card";

export type PaymentMethod = {
  id: string;
  label: string;
  icon: PaymentIconKind;
};

type PaymentOptionsRowProps = {
  methods: PaymentMethod[];
  className?: string;
  ariaLabel?: string;
};

function PaymentIcon({ kind }: { kind: PaymentIconKind }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
      {kind === "cash" && (
        <g {...common}>
          <rect x="2.8" y="6.5" width="18.4" height="11" rx="1.8" />
          <circle cx="12" cy="12" r="2.7" />
          <path d="M5.8 9.5v.01" />
          <path d="M18.2 14.5v.01" />
        </g>
      )}
      {kind === "card" && (
        <g {...common}>
          <rect x="2.8" y="5.5" width="18.4" height="13" rx="2" />
          <path d="M4 9.5h16" />
          <path d="M6.8 14h4.2" />
        </g>
      )}
      {kind === "contactless" && (
        <g {...common}>
          <path d="M6.8 9.2c1.4 1.5 1.4 4.1 0 5.6" />
          <path d="M10.6 7.2c2.4 2.4 2.4 7.2 0 9.6" />
          <path d="M14.4 5.2c3.5 3.4 3.5 10.2 0 13.6" />
          <path d="M4 12h.01" />
        </g>
      )}
      {kind === "meal-card" && (
        <g {...common}>
          <rect x="3" y="5.8" width="18" height="12.4" rx="2" />
          <circle cx="9" cy="12" r="2.7" />
          <path d="M15.4 8.8v6.4" />
          <path d="M18 8.8v2.7c0 .8-.5 1.3-1.3 1.3" />
          <path d="M5.8 8.8v1.6" />
        </g>
      )}
    </svg>
  );
}

export default function PaymentOptionsRow({
  methods,
  className = "",
  ariaLabel = "Accepted payment types",
}: PaymentOptionsRowProps) {
  if (!methods.length) return null;

  return (
    <ul className={`payment-options-row ${className}`.trim()} aria-label={ariaLabel}>
      {methods.map((method) => (
        <li key={method.id} className="payment-options-row__item">
          <PaymentIcon kind={method.icon} />
          <span>{method.label}</span>
        </li>
      ))}
    </ul>
  );
}
