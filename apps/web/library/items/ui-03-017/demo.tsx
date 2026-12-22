"use client";

import { CalendarDays, Clock3, Info, Menu, Phone, Users } from "lucide-react";
import ActionSearchBar, { type CommandItem } from "./component";

const iconClass = "size-4";

const items: CommandItem[] = [
  {
    id: "book-table",
    label: "Book a table",
    icon: <CalendarDays className={iconClass} />,
    group: "Guests",
    keywords: ["reservation", "dinner"],
    children: [
      { id: "table-two", label: "Table for two", icon: <Users className={iconClass} /> },
      { id: "table-four", label: "Table for four", icon: <Users className={iconClass} /> },
      { id: "large-party", label: "Six or more guests", icon: <Users className={iconClass} /> },
    ],
    placeholder: "How many guests?",
  },
  {
    id: "menu",
    label: "See the menu",
    icon: <Menu className={iconClass} />,
    group: "Guests",
    keywords: ["food", "dishes", "dinner"],
  },
  {
    id: "hours",
    label: "Opening hours",
    icon: <Clock3 className={iconClass} />,
    group: "Information",
    keywords: ["open", "close", "time"],
  },
  {
    id: "allergies",
    label: "Tell us about allergies",
    icon: <Info className={iconClass} />,
    group: "Guests",
    keywords: ["nuts", "gluten", "diet"],
  },
  {
    id: "phone",
    label: "Call 020 7946 0100",
    icon: <Phone className={iconClass} />,
    group: "Information",
    href: "tel:+442079460100",
    keywords: ["telephone", "contact"],
  },
];

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-[5cqw] top-[5cqw] bottom-[20cqw] flex flex-col">
        <p className="mb-[3cqw] text-center font-mono text-[4.2cqw] font-semibold uppercase tracking-[0.08em] text-steel">
          Guest actions
        </p>
        <div className="text-[4.2cqw]">
          <ActionSearchBar
            items={items}
            defaultOpen
            defaultRecent={[]}
            label="Search restaurant help"
            placeholder="What do you need?"
            className="mx-auto max-w-none text-[1em] shadow-xl shadow-ink/10 [&_[role=listbox]]:max-h-[27cqw]"
          />
        </div>
      </div>
    </div>
  );
}
