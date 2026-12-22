import { DissolveText } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full flex-col items-center px-[5cqw] pt-[10cqw] text-center">
        <DissolveText
          accent="orange"
          as="h1"
          by="char"
          cell={3}
          className="display whitespace-nowrap text-[8cqw] leading-none tracking-[-0.02em]"
          delay={300}
          direction="random"
          duration={1100}
          matrix="bayer4"
          stagger={55}
          trigger="mount"
        >
          Spring menu is here
        </DissolveText>
        <p className="mt-[3.2cqw] max-w-[62cqw] text-pretty text-[3.8cqw] leading-snug text-steel">
          Seasonal plates for lunch and dinner
        </p>
      </div>
    </div>
  );
}
