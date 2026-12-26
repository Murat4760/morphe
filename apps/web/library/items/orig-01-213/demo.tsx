"use client";

import ShortcutListSheet from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper pb-[18%] text-ink">
      <ShortcutListSheet autoDemo>
        <div className="grid h-full content-start gap-[1cqw] p-[1.5cqw]">
          <nav className="flex gap-[0.8cqw] text-[2.7cqw] font-bold leading-none" aria-label="Page sections">
            <span className="rounded-full border border-rail px-[1.2cqw] py-[0.7cqw]">Menu</span>
            <span className="rounded-full border border-rail px-[1.2cqw] py-[0.7cqw]">Book</span>
            <span className="rounded-full border border-rail px-[1.2cqw] py-[0.7cqw]">Hours</span>
          </nav>
          <label className="grid gap-[0.4cqw] text-[2.5cqw] font-semibold">
            Your name
            <input className="h-[5cqw] rounded-[0.8cqw] border border-rail px-[1cqw] text-[2.5cqw]" autoComplete="name" placeholder="Keys stay quiet here" />
          </label>
        </div>
      </ShortcutListSheet>
    </div>
  );
}
