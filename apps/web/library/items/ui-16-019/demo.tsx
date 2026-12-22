import type { CSSProperties } from "react";

import { Avatar, AvatarGroup } from "./component";

const reviewers = [
  "Nora K",
  "Emre A",
  "Leyla S",
  "Mina D",
  "Theo B",
  "Sena P",
] as const;

const avatarScale = {
  "--avatar-size": "12cqw",
  "--avatar-overlap": "3.4cqw",
} as CSSProperties;

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full flex-col px-[5.5cqw] pt-[4.5cqw]">
        <p className="font-mono text-[4cqw] font-semibold leading-none tracking-[0.04em] text-steel">
          Guest notes
        </p>
        <div className="shelf mt-[2cqw] p-[3cqw]">
          <AvatarGroup
            aria-label="Six recent reviewers"
            outline="var(--color-white)"
            className="mx-auto w-fit"
            style={avatarScale}
          >
            {reviewers.map((name) => (
              <Avatar key={name} name={name} />
            ))}
          </AvatarGroup>
          <div className="mt-[3cqw] grid grid-cols-2 gap-[3cqw]">
            <figure className="border-t border-rail pt-[2cqw]">
              <blockquote className="text-[4.25cqw] font-semibold leading-[1.15]">
                “Bright, smoky fish.”
              </blockquote>
              <figcaption className="mt-[1.2cqw] text-[3.6cqw] leading-none text-steel">
                Nora K
              </figcaption>
            </figure>
            <figure className="border-t border-rail pt-[2cqw]">
              <blockquote className="text-[4.25cqw] font-semibold leading-[1.15]">
                “Warm, easy service.”
              </blockquote>
              <figcaption className="mt-[1.2cqw] text-[3.6cqw] leading-none text-steel">
                Emre A
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </div>
  );
}
