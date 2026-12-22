"use client";

import DownloadList, { type DownloadListFile } from "./component";

const menuUrl = new URL("./menu.pdf", import.meta.url).href;
const cateringUrl = new URL("./catering-pack.pdf", import.meta.url).href;

const files: DownloadListFile[] = [
  {
    id: "menu",
    title: "Seasonal menu",
    type: "PDF",
    size: "866 B",
    language: "English",
    href: menuUrl,
    downloadName: "seasonal-menu.pdf",
  },
  {
    id: "catering",
    title: "Catering pack",
    type: "PDF",
    size: "903 B",
    language: "English",
    href: cateringUrl,
    downloadName: "catering-pack.pdf",
  },
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[3%] pt-[4%]">
        <div className="shelf w-[94cqw] p-[2.4cqw] text-[4cqw]">
          <p className="mb-[1cqw] font-mono text-[3.1cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
            Guest copies
          </p>
          <DownloadList files={files} title="Downloads" />
        </div>
      </div>
    </div>
  );
}
