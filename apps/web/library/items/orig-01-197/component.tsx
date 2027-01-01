"use client";

import { useId, useState } from "react";

import "./what-changed-menu.css";

export type MenuChangeStatus = "new" | "back" | "gone" | "unchanged";

export type MenuChangeItem = {
  name: string;
  detail: string;
  price: string;
  status: MenuChangeStatus;
  originalIndex: number;
};

export type WhatChangedMenuProps = {
  since: string;
  items: MenuChangeItem[];
  defaultShowOld?: boolean;
  showOld?: boolean;
  onShowOldChange?: (showOld: boolean) => void;
  className?: string;
};

const statusLabel: Record<Exclude<MenuChangeStatus, "unchanged">, string> = {
  new: "New",
  back: "Back",
  gone: "Gone",
};

export default function WhatChangedMenu({
  since,
  items,
  defaultShowOld = false,
  showOld,
  onShowOldChange,
  className = "",
}: WhatChangedMenuProps) {
  const [innerShowOld, setInnerShowOld] = useState(defaultShowOld);
  const titleId = useId();
  const showingOld = showOld ?? innerShowOld;
  const ordered = [...items].sort((a, b) => a.originalIndex - b.originalIndex);
  const visible = ordered.filter((item) => showingOld || item.status !== "gone");
  const changed = (["new", "back", "gone"] as const).map((status) => ({
    status,
    dishes: ordered.filter((item) => item.status === status),
  }));

  const toggle = () => {
    const next = !showingOld;
    if (showOld === undefined) setInnerShowOld(next);
    onShowOldChange?.(next);
  };

  return (
    <section className={`wcm ${className}`.trim()} aria-labelledby={titleId}>
      <div className="wcm-head">
        <div>
          <p className="wcm-kicker">Menu changes since {since}</p>
          <h2 className="wcm-title" id={titleId}>What changed</h2>
        </div>
        <button aria-expanded={showingOld} className="wcm-toggle" onClick={toggle} type="button">
          {showingOld ? "Hide the old menu" : "Show the old menu"}
        </button>
      </div>

      <div className="wcm-summary" aria-label="Change summary">
        {changed.map(({ status, dishes }) => (
          <div className={`wcm-group wcm-group-${status}`} key={status}>
            <span className="wcm-count">{dishes.length}</span>
            <span className="wcm-status">{statusLabel[status]}</span>
            <span className="wcm-names">{dishes.map((dish) => dish.name).join(", ") || "None"}</span>
          </div>
        ))}
      </div>

      <ol className="wcm-list" aria-label={showingOld ? "Menu including removed dishes" : "Current menu"}>
        {visible.map((item) => {
          const gone = item.status === "gone";
          const changedItem = item.status !== "unchanged";
          return (
            <li className={`wcm-row wcm-row-${item.status}`} key={item.name}>
              <span className={`wcm-badge wcm-badge-${item.status}`}>
                {changedItem ? statusLabel[item.status as Exclude<MenuChangeStatus, "unchanged">] : "On"}
              </span>
              <span className="wcm-dish">
                <span className="wcm-name">
                  {gone ? <del>{item.name}</del> : changedItem ? <ins>{item.name}</ins> : item.name}
                </span>
                <span className="wcm-detail">{item.detail}</span>
              </span>
              <span className="wcm-price">{gone ? <del>{item.price}</del> : item.price}</span>
              {gone && showingOld ? <span className="sr-only"> (removed from the current menu)</span> : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
