export type Slot =
  | "hero"
  | "menu"
  | "gallery"
  | "reviews"
  | "booking"
  | "location"
  | "nav"
  | "footer"
  | "button"
  | "background"
  | "text"
  | "wrapper";

export type Category =
  | "text"
  | "background"
  | "gallery"
  | "menu"
  | "nav"
  | "proof"
  | "booking"
  | "status"
  | "info"
  | "3d";

export type Item = {
  id: string;
  n: number;
  name: string;
  kit: string;
  category: Category;
  slots: Slot[];
  trigger: "loop" | "load" | "scroll" | "hover" | "click";
  weight: "light" | "medium" | "webgl";
  heroEffect: boolean;
  deps: Record<string, string>;
  files: string[];
  source: { repo: string; commit: string; path: string } | { kind: "original"; inspiredBy: string[] };
  licence: string;
  goodFor: string;
  changes: string[];
};
