"use client";

import SlidingPhotoPuzzle from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper text-ink">
      <SlidingPhotoPuzzle
        autoDemo
        seed={29}
        imageSrc="/library/samples/02.webp"
        imageAlt="Baked fish with lemon and tomato"
      />
    </div>
  );
}
