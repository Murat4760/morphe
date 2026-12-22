"use client";

import { GradientAnimation } from "./component";

const GRADIENTS = [
  {
    centerX: 22,
    centerY: 26,
    stops: [
      { color: "#f2c200", position: 0 },
      { color: "#f2c200", position: 18 },
      { color: "#c9cec8", position: 56 },
      { color: "#eef0ec", position: 88 },
    ],
  },
  {
    centerX: 78,
    centerY: 30,
    stops: [
      { color: "#f2c200", position: 0 },
      { color: "#c9cec8", position: 38 },
      { color: "#5c666b", position: 68 },
      { color: "#eef0ec", position: 95 },
    ],
  },
  {
    centerX: 32,
    centerY: 74,
    stops: [
      { color: "#f2c200", position: 0 },
      { color: "#f2c200", position: 16 },
      { color: "#c9cec8", position: 52 },
      { color: "#eef0ec", position: 88 },
    ],
  },
];

export default function Demo() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <GradientAnimation animationDuration={4.2} gradients={GRADIENTS} />
      <div className="relative z-10 flex h-full w-full items-center justify-center p-4 pb-16">
        <div className="shelf max-w-[236px] p-4 text-center">
          <p className="text-t20 font-semibold leading-snug">
            Braised lamb, warm bread, poured tea.
          </p>
        </div>
      </div>
    </div>
  );
}
