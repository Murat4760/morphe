import HalftoneBackground from "./component";

export default function Demo() {
  return (
    <HalftoneBackground
      src="/library/samples/02.webp"
      cell={8}
      angle={45}
      loupe
      className="h-full min-h-0 items-start bg-paper text-ink"
    >
      <div className="shelf relative m-[5cqw] mb-[20cqw] w-[50cqw] p-[4cqw]">
        <p className="display text-[6cqw] leading-none">Baked fish with lemon</p>
        <p className="mt-[1.7cqw] text-[3.8cqw] leading-snug text-steel">Tomato, herbs and warm rice.</p>
      </div>
    </HalftoneBackground>
  );
}
