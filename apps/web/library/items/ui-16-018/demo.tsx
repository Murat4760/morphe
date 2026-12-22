"use client";

import { NotFound } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <NotFound
        code="404"
        title="This page is off the menu"
        description="The link may be broken or the page moved."
        detail="/menu/spring"
        cell={3}
        depth={3}
        className="w-full max-w-none px-[4cqw] py-[1cqw] [&>div:first-child]:max-w-none [&>div:first-child]:px-[10cqw] [&>div:nth-child(2)]:mt-[2cqw] [&>div:nth-child(2)]:max-w-none [&>div:nth-child(2)]:gap-[1cqw] [&_h1]:text-[5.8cqw] [&_h1]:leading-none [&_p]:text-[4.2cqw] [&_p]:leading-snug [&>p]:mt-[1cqw] [&>p]:px-[2cqw] [&>p]:py-[0.8cqw] [&>p]:text-[3.5cqw]"
      />
    </div>
  );
}
