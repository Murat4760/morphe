"use client";

import { useMemo } from "react";
import { useCart } from "@/components/library/cart";
import { encode } from "@/lib/master-code.mjs";
import type { Item } from "@/library/types";

function list(numbers: number[]) {
  const runs: string[] = [];
  for (let i = 0; i < numbers.length; i++) {
    let j = i;
    while (j + 1 < numbers.length && numbers[j + 1] === numbers[j] + 1) j++;
    runs.push(j - i >= 2 ? `${numbers[i]}–${numbers[j]}` : j > i ? `${numbers[i]}, ${numbers[j]}` : String(numbers[i]));
    i = j;
  }
  const parts = runs.join(", ").split(", ");
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
}

export default function WrittenChoice({ all }: { all: Item[] }) {
  const { items: chosen, openCart } = useCart();
  const mine = chosen.length > 0;
  const shown = mine ? chosen : all;
  const numbers = useMemo(() => shown.map((item) => item.n).sort((a, b) => a - b), [shown]);
  const code = useMemo(() => encode(numbers), [numbers]);
  return (
    <div className="max-w-[26rem]">
      <div aria-live="polite">
      <p className="text-m-15 text-m-muted">{mine ? "Your cart, written down" : `All ${all.length} forms here, written down`}</p>
      <p className={`m-code mt-1 break-all text-m-17 ${mine ? "text-m-hand" : "text-m-ink"}`}>{code}</p>
      <p className="mt-1 text-m-15 text-m-muted">
        {numbers.length === 1 ? "Form" : "Forms"} <span className="m-num font-normal text-m-muted">{list(numbers)}</span>
      </p>
      </div>
      <button type="button" className="m-btn m-btn-quiet mt-4" onClick={openCart}>
        Open cart
      </button>
    </div>
  );
}
