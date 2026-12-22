import type { Item, Slot } from "../library/types";

export declare const slotOrder: Slot[];
export declare function warningsFor(items: Item[]): string[];
export declare function groupedItems(items: Item[]): [Slot, Item[]][];
