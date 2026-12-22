"use client";

import { LineShadowText } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full flex-col items-center justify-center gap-[3cqw] bg-paper p-6 text-center text-ink">
      <LineShadowText as="h2" shadowColor="#5c666b" className="display text-[23cqw]">
        Bread
      </LineShadowText>
      <p className="text-[5cqw] text-steel">Baked fresh every morning</p>
    </div>
  );
}
