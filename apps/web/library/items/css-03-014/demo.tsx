import GlassCaption from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <img
        src="/library/samples/11.webp"
        alt="Small plated starter"
        width={1200}
        height={900}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <GlassCaption className="absolute left-[5cqw] top-[5cqw] w-[58cqw] px-[4cqw] py-[3.2cqw]">
        <h2 className="display text-[5.2cqw] leading-[1.05] text-balance">Small plated starter</h2>
        <p className="mt-[1.2cqw] text-[3.8cqw] font-semibold leading-[1.15]">
          Leek, cheese, herb oil · milk
        </p>
      </GlassCaption>
    </div>
  );
}
