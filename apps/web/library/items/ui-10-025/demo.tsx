"use client";

import { LoaderCircle, Play } from "lucide-react";

import HoverVideoPlayer from "./component";
import type {} from "./kitchen-oven.webm";

const videoSrc = new URL("./kitchen-oven.webm", import.meta.url).href;

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <section className="flex h-full w-full flex-col px-[5cqw] pt-[4cqw] pb-[max(64px,8cqw)]" aria-labelledby="oven-preview-title">
        <div className="flex items-end justify-between gap-[3cqw]">
          <div>
            <p className="text-[clamp(0.72rem,2.7cqw,1rem)] font-medium leading-none text-steel">Tonight</p>
            <h2 id="oven-preview-title" className="display mt-[1cqw] text-[clamp(1.35rem,6.8cqw,2.7rem)] leading-none tracking-tight">
              From the oven
            </h2>
          </div>
          <p className="max-w-[42%] text-right text-[clamp(0.72rem,2.7cqw,1rem)] leading-snug font-medium text-steel">
            Wood-fired fish and warm bread.
          </p>
        </div>
        <div className="mt-[3cqw] min-h-0 flex-1">
          <HoverVideoPlayer
            videoSrc={videoSrc}
            thumbnailSrc="/library/samples/07.webp"
            thumbnailAlt="Pizza in the wood-fired oven"
            ariaLabel="Preview of food baking in the wood-fired oven"
            className="h-full w-full rounded-[3cqw] border border-rail shadow-sm"
            muted
            restartOnPaused
            playbackStartDelay={120}
            pausedOverlay={
              <div className="flex flex-col items-center gap-[2cqw] px-[4cqw] text-center text-white">
                <span className="flex size-[11cqw] max-h-14 max-w-14 min-h-9 min-w-9 items-center justify-center rounded-full bg-white text-ink shadow-lg">
                  <Play className="ml-[0.5cqw] size-[4.5cqw] max-h-6 max-w-6 min-h-4 min-w-4 fill-current" aria-hidden="true" />
                </span>
                <span className="text-[clamp(0.75rem,3cqw,1rem)] font-semibold">Hover or focus to play</span>
              </div>
            }
            loadingOverlay={
              <span className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[clamp(0.72rem,2.8cqw,0.95rem)] font-semibold text-ink shadow-sm">
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                Loading
              </span>
            }
            hoverOverlay={
              <div className="pointer-events-none relative h-full w-full">
                <span className="absolute top-[3cqw] left-[3cqw] rounded-full bg-white px-[2.4cqw] py-[1cqw] text-[clamp(0.68rem,2.5cqw,0.9rem)] font-semibold text-ink shadow-sm">
                  Playing
                </span>
              </div>
            }
          />
        </div>
      </section>
    </div>
  );
}
