"use client";

import { ScrambleText } from "./component";

const special = "SOUR CHERRY DUCK";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full justify-center overflow-hidden bg-paper text-ink">
      <div className="flex h-[calc(100%-56px)] w-full flex-col items-center justify-center px-[6cqw] text-center">
        <ScrambleText
          text={special}
          trigger="mount"
          speed={10}
          scramble={10}
          tabIndex={0}
          className="max-w-full whitespace-nowrap font-mono text-[7.2cqw] font-semibold leading-none tracking-[-0.04em] outline-offset-[1cqw]"
        />
        <p className="mt-[3.2cqw] text-[3.4cqw] leading-snug text-steel">
          £24 · contains soy and sesame
        </p>
      </div>
    </div>
  );
}
