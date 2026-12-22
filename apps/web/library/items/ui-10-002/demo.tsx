"use client";

import {
  HeroLiquidMetalContent,
  HeroLiquidMetalDescription,
  HeroLiquidMetalHeading,
  HeroLiquidMetalRoot,
  HeroLiquidMetalVisual,
} from "./component";

export default function Demo() {
  return (
    <HeroLiquidMetalRoot
      srTitle="Open fire, late pours"
      title="Open fire,"
      subtitle="late pours"
      description="Skewers, warm bread and cold wine."
      showCta={false}
      showBadges={false}
      image=""
      shape="metaballs"
      colorBack="#eef0ec00"
      colorTint="#f2c200"
      repetition={4}
      softness={0.35}
      shiftRed={0.35}
      shiftBlue={-0.35}
      distortion={0.32}
      contour={0.55}
      speed={0.95}
      scale={0.94}
      fit="contain"
      className="@container bg-paper text-ink"
    >
      <div className="relative z-10 grid h-full w-full grid-cols-[50%_50%] items-center gap-[2cqw] px-[5cqw] pt-[3cqw] pb-[max(64px,22cqw)]">
        <HeroLiquidMetalContent className="gap-[2cqw]! p-0!">
          <HeroLiquidMetalHeading
            className="pt-0! text-left!"
            headingClassName="display text-[clamp(1.25rem,6.6cqw,2.75rem)]! leading-[1.02]! tracking-tight!"
          />
          <HeroLiquidMetalDescription
            className="mx-0! max-w-none! pb-0! text-left!"
            descriptionClassName="text-[clamp(0.875rem,3.8cqw,1.5rem)]! leading-snug! font-medium! text-steel!"
          />
        </HeroLiquidMetalContent>
        <HeroLiquidMetalVisual
          className="block! h-full! w-full!"
          desktopClassName="rounded-2xl"
          desktopShaderProps={{
            width: undefined,
            height: undefined,
            style: { width: "100%", height: "100%" },
          }}
        />
      </div>
    </HeroLiquidMetalRoot>
  );
}
