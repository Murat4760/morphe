import { Voronoi } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <Voronoi
        variant="stone"
        scale={0.8}
        wall={1.7}
        drift={0.45}
        fade={0.2}
        cell={3}
        palette={["#eef0ec", "#14181a"]}
        colors={["#f2c200", "#c9cec8", "#5c666b"]}
        className="absolute inset-0"
      />
      <div className="pointer-events-none absolute inset-x-[6cqw] top-[5cqw]">
        <div className="shelf max-w-[68cqw] p-[4cqw]">
          <p className="font-mono text-[3.8cqw] font-bold uppercase tracking-[0.18em] text-steel">
            About the room
          </p>
          <h2 className="mt-[1.5cqw] font-display text-[6.8cqw] font-bold leading-[0.95] tracking-tight">
            Tiles, timber and low light.
          </h2>
          <p className="mt-[2.2cqw] max-w-[48cqw] text-[4.2cqw] leading-[1.25] text-steel">
            A small dining room for slow lunches, wood fired fish and rice
            pudding.
          </p>
        </div>
      </div>
    </div>
  );
}
