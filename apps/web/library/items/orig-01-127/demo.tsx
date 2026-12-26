import TerrazzoFloor from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper pb-[18%] text-ink">
      <TerrazzoFloor seed="supper-room" chipCount={62} quietZone={{ x: 0.5, y: 0.34, radius: 0.43, strength: 0.9 }}>
        <div className="flex h-full items-start justify-center px-[5cqw] pt-[5cqw]">
          <section className="w-[76cqw] rounded-[2cqw] border border-rail border-b-[0.8cqw] bg-white/90 p-[3.2cqw] shadow-[0_0.4cqw_1.6cqw_rgba(20,24,26,0.08)]">
            <p className="font-mono text-[3.3cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
              Sample menu
            </p>
            <h2 className="display mt-[1.4cqw] max-w-[13ch] text-[6.8cqw] leading-[0.96]">
              Seasonal plates in a calm room
            </h2>
            <p className="mt-[2.1cqw] text-[4cqw] font-semibold leading-snug text-steel">
              Tuesday to Saturday · 18:00–22:30
            </p>
          </section>
        </div>
      </TerrazzoFloor>
    </div>
  );
}
