"use client";

import InstantPhotoDevelop from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pb-[20%] pt-[1.5%] text-ink">
      <div className="w-[46cqw] text-[clamp(10px,3.7cqw,23px)]">
        <InstantPhotoDevelop
          src="/library/samples/02.webp"
          alt="Baked fish with lemon and tomato"
          width={1200}
          height={900}
          caption="Baked fish, today"
          developMs={4000}
          autoShakeMs={2200}
        />
      </div>
    </div>
  );
}
