"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import MenuScrollspyChips, { type MenuScrollspySection } from "./component";

const sections: MenuScrollspySection[] = [
  {
    id: "snacks",
    label: "Snacks",
    note: "small plates",
    items: [
      {
        name: "Wood-fired flatbread",
        price: "£5",
        description: "Warm bread with herb oil.",
        allergens: ["wheat"],
      },
      {
        name: "Marinated olives",
        price: "£4",
        description: "Lemon peel and thyme.",
        allergens: ["none"],
      },
    ],
  },
  {
    id: "starters",
    label: "Starters",
    note: "from noon",
    items: [
      {
        name: "Leek soup",
        price: "£7",
        description: "Potato, thyme and brown bread.",
        allergens: ["milk", "wheat"],
      },
      {
        name: "Tomato salad",
        price: "£8",
        description: "Herbs, cucumber and sharp leaves.",
        allergens: ["none"],
      },
    ],
  },
  {
    id: "grill",
    label: "Coal grill",
    note: "cooked to order",
    items: [
      {
        name: "Baked fish",
        price: "£18",
        description: "Lemon, tomato and potatoes.",
        allergens: ["fish"],
      },
      {
        name: "Half chicken",
        price: "£15",
        description: "Garlic, lemon and pan juices.",
        allergens: ["none"],
      },
      {
        name: "Mushroom skewer",
        price: "£13",
        description: "Herb butter and onions.",
        allergens: ["milk"],
      },
    ],
  },
  {
    id: "rice",
    label: "Rice and sides",
    note: "for the table",
    items: [
      {
        name: "Buttered rice",
        price: "£6",
        description: "Steamed rice with herbs.",
        allergens: ["milk"],
      },
      {
        name: "Crisp potatoes",
        price: "£5",
        description: "Sea salt and garlic.",
        allergens: ["none"],
      },
    ],
  },
  {
    id: "sweets",
    label: "Sweets",
    note: "until 22:00",
    items: [
      {
        name: "Rice pudding",
        price: "£6",
        description: "Vanilla and toasted almonds.",
        allergens: ["milk", "almonds"],
      },
      {
        name: "Pear tart",
        price: "£7",
        description: "Thin pastry and cream.",
        allergens: ["wheat", "milk", "egg"],
      },
    ],
  },
];

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    let interrupted = false;
    const interrupt = () => {
      interrupted = true;
    };
    root.addEventListener("pointerdown", interrupt, true);
    root.addEventListener("wheel", interrupt, true);
    root.addEventListener("touchstart", interrupt, true);
    root.addEventListener("keydown", interrupt, true);

    const sequence = ["grill", "rice", "sweets", "starters"];
    const timers = sequence.map((id, index) => window.setTimeout(() => {
      if (interrupted) return;
      root.querySelector<HTMLElement>(`[data-mssc-chip="${id}"]`)?.click();
    }, 480 + index * 1250));

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      root.removeEventListener("pointerdown", interrupt, true);
      root.removeEventListener("wheel", interrupt, true);
      root.removeEventListener("touchstart", interrupt, true);
      root.removeEventListener("keydown", interrupt, true);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <MenuScrollspyChips sections={sections}>
        <p>Kitchen open 12:00-22:30 · 000 000 0000 · prices include service</p>
      </MenuScrollspyChips>
    </div>
  );
}
