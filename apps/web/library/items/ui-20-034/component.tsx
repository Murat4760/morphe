"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface CountedCategoryTab {
  label: string;
  count: number;
  content: ReactNode;
}

export interface CountedCategoryTabsProps {
  tabs: CountedCategoryTab[];
  tabListLabel: string;
  initialIndex?: number;
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  className?: string;
}

export default function CountedCategoryTabs({
  tabs,
  tabListLabel,
  initialIndex = 0,
  activeIndex,
  onActiveIndexChange,
  className,
}: CountedCategoryTabsProps) {
  const idPrefix = useId();
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [uncontrolledIndex, setUncontrolledIndex] = useState(initialIndex);
  const selectedIndex = Math.min(activeIndex ?? uncontrolledIndex, Math.max(0, tabs.length - 1));

  const selectTab = (index: number, focus = false) => {
    if (focus) tabRefs.current[index]?.focus();
    if (activeIndex === undefined) setUncontrolledIndex(index);
    onActiveIndexChange?.(index);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const tabListEl = tabListRef.current;
    if (!tabListEl) return;
    const isVertical = tabListEl.getAttribute("aria-orientation") === "vertical";
    const keys = isVertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];

    if (!isVertical && getComputedStyle(tabListEl).direction === "rtl") keys.reverse();

    const [prevKey, nextKey] = keys;
    let nextIndex: number | undefined;

    if (event.key === nextKey) nextIndex = (index + 1) % tabs.length;
    else if (event.key === prevKey) nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    selectTab(nextIndex, true);
  };

  return (
    <div className={className}>
      <div className="overflow-x-auto border-b border-gray-200">
        <div ref={tabListRef} role="tablist" aria-label={tabListLabel} className="flex w-max gap-6">
          {tabs.map((tab, index) => {
            const selected = index === selectedIndex;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                id={`${idPrefix}-tab-${index}`}
                aria-controls={`${idPrefix}-panel-${index}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                className="group -mb-px flex shrink-0 items-center gap-2 border-b-2 border-transparent px-1 py-3 text-sm font-medium text-gray-600 hover:border-gray-300 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 aria-selected:border-indigo-600 aria-selected:text-indigo-600"
                onClick={() => selectTab(index)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                {tab.label}<span
                  className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700 group-aria-selected:bg-indigo-100 group-aria-selected:text-indigo-700"
                  >{tab.count}</span
                >
              </button>
            );
          })}
        </div>
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.label}
          role="tabpanel"
          id={`${idPrefix}-panel-${index}`}
          aria-labelledby={`${idPrefix}-tab-${index}`}
          tabIndex={0}
          hidden={index !== selectedIndex}
          className="mt-6 text-pretty text-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
