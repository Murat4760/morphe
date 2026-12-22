"use client";

import { useEffect, useState } from "react";

import { AnimateIcon } from "./animate-icon";
import { makeIcon } from "./component";
import { blink, kf, rock, turn } from "./motions";

const BellRing = makeIcon(
  "BellRing",
  [
    { tag: "path", d: "M10.268 21a2 2 0 0 0 3.464 0", part: "clapper" },
    { tag: "path", d: "M22 8c0-2.3-.8-4.3-2-6", part: "waves" },
    {
      tag: "path",
      d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
      part: "body",
    },
    { tag: "path", d: "M4 2C2.8 3.7 2 5.7 2 8", part: "waves" },
  ],
  { default: { body: rock([-6, 5, -3]), clapper: kf({ x: [0, 1.5, -1.5, 0.5, 0] }, 0.5), waves: blink(0.05) } },
  { origins: { body: [12, 2] } },
);

const MapPin = makeIcon(
  "MapPin",
  [
    { tag: "path", d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" },
    { tag: "circle", cx: 12, cy: 10, r: 3 },
  ],
  { default: { group: kf({ y: [0, -2, 0, -0.5, 0] }, 0.5) } },
);

const Star = makeIcon(
  "Star",
  [
    {
      tag: "path",
      d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
    },
  ],
  { default: { group: turn(72, 0.5) } },
);

const actions = [
  { href: "#service", label: "Service", Icon: BellRing, autoplay: true },
  { href: "#find-us", label: "Find us", Icon: MapPin, autoplay: false },
  { href: "#reviews", label: "Reviews", Icon: Star, autoplay: false },
];

export default function Demo() {
  const [selfDemo, setSelfDemo] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setSelfDemo(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[5cqw] pt-[6cqw] pb-[max(64px,20cqw)]">
        <nav aria-label="Guest shortcuts" className="shelf w-full p-[2.5cqw]">
          <div className="grid gap-[1.6cqw]">
            {actions.map(({ href, label, Icon, autoplay }) => (
              <AnimateIcon key={label} {...(autoplay ? { animate: selfDemo, loop: true, loopDelay: 850 } : { animateOnHover: true })} asChild>
                <a
                  href={href}
                  className="flex h-[9cqw] items-center gap-[2.5cqw] rounded-[1.5cqw] border-[0.35cqw] border-ink px-[2.5cqw] text-[5cqw] font-semibold leading-none no-underline transition-colors hover:bg-accent focus-visible:bg-accent"
                >
                  <Icon size="5.5cqw" className="shrink-0" />
                  <span>{label}</span>
                </a>
              </AnimateIcon>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
