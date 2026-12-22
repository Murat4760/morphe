"use client";

import type { Item } from "@/library/types";
import { useCart } from "./cart";
import CopyTextButton from "./CopyTextButton";

export default function ItemActions({ item }: { item: Item }) {
  const cart = useCart();
  const inCart = cart.has(item.id);
  return (
    <div className="flex flex-wrap items-start gap-3">
      <button
        type="button"
        className={inCart ? "m-btn m-btn-quiet" : "m-btn"}
        onClick={() => (inCart ? cart.remove(item.id) : cart.add(item.id))}
      >
        {inCart ? "Remove from cart" : "Add to cart"}
      </button>
      <CopyTextButton text={item.id}>Copy ID</CopyTextButton>
    </div>
  );
}
