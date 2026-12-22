import type { Item } from "./types";

export function weightLabel(weight: Item["weight"]) {
  return weight === "webgl" ? "3D, heavy" : weight;
}
