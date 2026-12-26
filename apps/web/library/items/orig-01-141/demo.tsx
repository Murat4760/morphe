import TerraceStringLights from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden">
      <TerraceStringLights className="absolute inset-0" strings={3} sag={0.12} bulbsPerString={11} />
      <div className="absolute inset-x-0 bottom-[28%] px-[6%]">
        <div className="max-w-[88%]">
          <h2 className="display text-[8.2cqw] leading-none tracking-[-0.035em] text-paper text-balance">
            Terrace evenings
          </h2>
          <p className="mt-[1.1cqw] text-[4cqw] font-semibold leading-tight text-paper/85">
            Dinner outside, 18:00 to 22:30.
          </p>
        </div>
      </div>
    </div>
  );
}
