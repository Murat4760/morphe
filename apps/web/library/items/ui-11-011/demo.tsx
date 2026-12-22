"use client";

import { HeroVideoDialog } from "./component";
import type {} from "./kitchen-oven.webm";

const videoSrc = new URL("./kitchen-oven.webm", import.meta.url).href;

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper px-[5%] pt-[4%]">
      <HeroVideoDialog
        thumbnailSrc="/library/samples/07.webp"
        thumbnailAlt="Pizza in the wood-fired oven"
        videoSrc={videoSrc}
        transcript="Silent kitchen clip: dough is shaped, topped and baked in the wood-fired oven."
      />
    </div>
  );
}
