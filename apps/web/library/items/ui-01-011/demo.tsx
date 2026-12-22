"use client";

import { useReducedMotion } from "motion/react";
import { Tilt } from "./component";

export default function Demo() {
  const reduce = useReducedMotion();

  return (
    <div className="@container flex h-full w-full items-center justify-center bg-plate pb-14 text-white">
      <Tilt
        className="relative h-[40cqw] max-h-72 w-[78%] max-w-xl -rotate-3 rounded-card bg-ink shadow-xl"
        rotationFactor={reduce ? 0 : 14}
        springOptions={{ stiffness: 200, damping: 20 }}
      >
        <div
          className="absolute inset-0 rounded-card bg-cover bg-center"
          style={{ backgroundImage: "url('/library/samples/09.webp')" }}
        />
        <div className="absolute inset-0 rounded-card bg-linear-to-t from-ink via-ink/50 to-transparent" />
        <div className="absolute inset-x-[4cqw] bottom-[4cqw] [transform:translateZ(24px)]">
          <p className="display text-[clamp(22px,8cqw,56px)]">Sourdough</p>
        </div>
      </Tilt>
    </div>
  );
}
