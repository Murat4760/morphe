import MostOrderedChart, { type MostOrderedEntry } from "./component";

const entries: MostOrderedEntry[] = [
  { id: "citrus-salad", name: "Citrus salad", count: 46, previousRank: 4 },
  { id: "lamb-flatbread", name: "Lamb flatbread", count: 43, previousRank: 1 },
  { id: "wood-rice", name: "Wood rice", count: 38, previousRank: 2 },
  { id: "honey-cake", name: "Honey cake", count: 31, previousRank: null },
  { id: "bean-soup", name: "Bean soup", count: 27, previousRank: 3 },
];

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden p-[1.5%] pb-[56px]">
      <MostOrderedChart entries={entries} />
    </div>
  );
}
