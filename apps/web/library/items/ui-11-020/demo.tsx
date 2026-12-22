"use client";

import { AvatarCircles } from "./component";

const avatars = ["01", "03", "04", "08", "09"].map((n) => ({
  imageUrl: `/library/samples/${n}.webp`,
  profileUrl: "#",
}));

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full flex-col items-center gap-[4cqw] px-[6cqw] pt-[14cqw]">
        <h2 className="display text-center text-[8cqw]">Sunday supper</h2>
        <AvatarCircles
          avatarUrls={avatars}
          numPeople={120}
          className="-space-x-[5cqw] [&_a]:size-[15cqw] [&_a]:text-[5cqw] [&_img]:size-[15cqw]"
        />
        <p className="text-center text-[5cqw] leading-tight text-steel">120 regulars reserved this month</p>
      </div>
    </div>
  );
}
