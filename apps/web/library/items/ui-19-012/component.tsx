"use client";

import { ChevronDownIcon } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export interface CheckableMenuOption {
  id: string;
  label: string;
  defaultChecked?: boolean;
}

export interface CheckableOptionsMenuProps {
  triggerLabel?: string;
  options?: CheckableMenuOption[];
  container?: HTMLElement | null;
  contentStyle?: CSSProperties;
  defaultOpen?: boolean;
}

const defaultOptions: CheckableMenuOption[] = [
  { id: "bread", label: "Extra bread", defaultChecked: true },
  { id: "nut-free", label: "Nut-free sauce" },
];

export default function Component({
  triggerLabel = "Checkbox items",
  options = defaultOptions,
  container,
  contentStyle,
  defaultOpen = false,
}: CheckableOptionsMenuProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(options.map((option) => [option.id, Boolean(option.defaultChecked)])),
  );
  const suppressInitialOpenFocus = useRef(defaultOpen);

  return (
    <DropdownMenu defaultOpen={defaultOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="min-h-11">
          {triggerLabel}
          <ChevronDownIcon
            aria-hidden="true"
            className="-me-1 opacity-60"
            size={16}
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        container={container}
        style={contentStyle}
        onOpenAutoFocus={(event) => {
          if (suppressInitialOpenFocus.current) {
            suppressInitialOpenFocus.current = false;
            event.preventDefault();
          }
        }}
      >
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.id}
            checked={Boolean(checked[option.id])}
            className="min-h-11"
            onCheckedChange={(value) =>
              setChecked((current) => ({ ...current, [option.id]: value === true }))
            }
          >
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
