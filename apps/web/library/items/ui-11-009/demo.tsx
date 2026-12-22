"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import useMeasure from "react-use-measure";
import { Lens } from "./component";

export default function Demo() {
  const [ref, { width, height }] = useMeasure();
  const reduced = useReducedMotion();
  const [x, setX] = useState(0.65);

  useEffect(() => {
    if (reduced) return;
    const sweep = animate(0.29, 0.65, { duration: 1.8, ease: "easeInOut", onUpdate: setX });
    return () => sweep.stop();
  }, [reduced]);

  return (
    <div className="@container h-full w-full bg-paper px-[5%] pt-[4%]">
      <div ref={ref} className="[&>div]:focus-visible:outline-plate">
        <Lens
          ariaLabel="Pistachio baklava. Move the lens with the arrow keys."
          defaultPosition={{ x: width * x, y: height * 0.44 }}
          lensSize={width * 0.45}
          zoomFactor={2.15}
          duration={reduced ? 0 : 0.15}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- Portable local sample. */}
          <img src="/library/samples/04.webp" alt="Two pieces of pistachio baklava"
            className="h-[55cqw] w-full object-cover" />
        </Lens>
      </div>
    </div>
  );
}
