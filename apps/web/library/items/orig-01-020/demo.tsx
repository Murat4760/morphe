"use client";

import PromoQaPanel, { type PromoQaReport } from "./component";

const report: PromoQaReport = {
  length: { value: "42 s", status: "warn", reason: "42 s, trim toward 35 s" },
  aspect: { value: "16:9", status: "pass", reason: "16:9 matches the frame" },
  captions: { value: "Missing", status: "fail", reason: "No caption track yet" },
  loudness: { value: "-14.2 LUFS", status: "pass", reason: "-14.2 LUFS, in target" },
  endCard: { value: "Missing", status: "warn", reason: "No end card hold" },
};

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[3%] text-ink">
      <div className="shelf w-[94cqw] p-[2.2cqw] text-[3.75cqw]">
        <PromoQaPanel
          report={report}
          autoRun
          stepMs={420}
          image={{
            src: "/library/samples/03.webp",
            alt: "Adana kebab with rice",
            width: 1200,
            height: 900,
          }}
        />
      </div>
    </div>
  );
}
