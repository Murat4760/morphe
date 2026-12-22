"use client";

import type { CSSProperties } from "react";

import TextureCard, {
  TextureCardContent,
  TextureCardDescription,
  TextureCardHeader,
  TextureCardTitle,
  TextureSeparator,
} from "./component";

const cardStyle = { "--radius": "3cqw" } as CSSProperties;

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4cqw] pb-14 text-ink">
      <TextureCard className="w-[86cqw] bg-white" style={cardStyle}>
        <TextureCardHeader className="px-[4cqw] pb-[2cqw] pt-[3cqw]">
          <TextureCardTitle className="display pl-0 text-[5.8cqw] leading-none">
            Market salad
          </TextureCardTitle>
          <TextureCardDescription className="pl-0 text-[4.4cqw] leading-tight text-steel">
            Served noon to 4 pm
          </TextureCardDescription>
        </TextureCardHeader>
        <TextureSeparator />
        <TextureCardContent className="flex items-center gap-[3.5cqw] px-[4cqw] py-[3cqw]">
          <img
            alt="Salad bowl with avocado and chickpeas"
            className="h-[15cqw] w-[15cqw] shrink-0 rounded-[1.5cqw] object-cover"
            height="900"
            src="/library/samples/08.webp"
            width="1200"
          />
          <div className="min-w-0">
            <p className="text-[4.6cqw] leading-tight text-ink">
              Avocado, chickpeas, tahini
            </p>
            <p className="mt-[1cqw] text-[4.2cqw] leading-tight text-steel">
              Contains sesame
            </p>
            <p className="mt-[1cqw] font-mono text-[4.6cqw] font-semibold leading-none">
              $16
            </p>
          </div>
        </TextureCardContent>
      </TextureCard>
    </div>
  );
}
