import {
  ShadowCard,
  ShadowCardBevel,
  ShadowCardPixelGradient,
} from "./component";

const paper = "#eef0ec";
const rail = "#c9cec8";
const plate = "#f2c200";
const steel = "#5c666b";

const pixelColors = [
  [plate, rail, plate, rail, rail, plate, paper, paper, steel, rail],
  [paper, paper, plate, rail, paper, rail, paper, steel, paper, rail],
  [plate, paper, rail, rail, paper, steel, plate, paper, rail, rail],
  [paper, paper, rail, paper, plate, paper, plate, paper, rail, paper],
  [rail, rail, paper, paper, steel, rail, paper, paper, plate, steel],
  [paper, paper, paper, paper, rail, rail, plate, rail, plate, paper],
  [paper, paper, paper, paper, paper, paper, rail, paper, paper, rail],
  [rail, paper, paper, steel, rail, paper, steel, plate, paper, paper],
  [rail, paper, paper, paper, plate, paper, paper, paper, paper, rail],
  [paper, paper, paper, plate, paper, paper, rail, paper, plate, rail],
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full justify-center bg-paper px-[5cqw] pt-[4cqw] text-ink">
      <ShadowCard className="flex h-[47cqw] w-[86cqw] bg-white">
        <div className="relative h-full w-[36%] shrink-0 overflow-hidden border-r border-rail">
          <ShadowCardPixelGradient colors={pixelColors} />
        </div>
        <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between p-[4cqw]">
          <div>
            <p className="font-mono text-[3.5cqw] font-bold uppercase tracking-[0.18em] text-steel">
              Tonight&apos;s special
            </p>
            <h2 className="mt-[1.5cqw] font-display text-[6.2cqw] font-bold leading-[0.95] tracking-tight">
              Charred leek pie
            </h2>
          </div>
          <div className="flex items-end justify-between gap-[3cqw]">
            <p className="max-w-[27cqw] text-[4cqw] leading-[1.2] text-steel">
              Whipped feta, herb oil and a crisp rye crust.
            </p>
            <p className="font-display text-[6cqw] font-bold leading-none">
              £14
            </p>
          </div>
        </div>
        <ShadowCardBevel />
      </ShadowCard>
    </div>
  );
}
