"use client";

import ThreeStageJobPhotos, { type JobPhotoStage } from "./component";

function StageArtwork({ stage }: { stage: "before" | "during" | "after" }) {
  const before = stage === "before";
  const during = stage === "during";
  const after = stage === "after";

  return (
    <svg className="tsp-art" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="640" height="400" fill="#eef0ec" />
      <rect y="248" width="640" height="152" fill="#c9cec8" opacity="0.34" />
      <path d="M0 248h640" stroke="#c9cec8" strokeWidth="4" />
      <rect x="52" y="48" width="124" height="78" rx="8" fill="#ffffff" stroke="#c9cec8" strokeWidth="4" />
      <path d="M64 82h100M114 56v62" stroke="#c9cec8" strokeWidth="3" />
      <rect x="452" y="58" width="116" height="16" rx="8" fill="#c9cec8" opacity="0.7" />
      <rect x="470" y="82" width="76" height="10" rx="5" fill="#c9cec8" opacity="0.52" />

      <g>
        <path d="M96 168h448l42 50H54z" fill={after ? "#14181a" : during ? "#5c666b" : "#c9cec8"} stroke="#14181a" strokeWidth="6" strokeLinejoin="round" />
        <path d="M54 218h532v32c0 11-9 20-20 20H74c-11 0-20-9-20-20z" fill={after ? "#5c666b" : "#ffffff"} stroke="#14181a" strokeWidth="6" />
        <path d="M101 270v72M539 270v72" stroke="#14181a" strokeWidth="18" strokeLinecap="round" />
        <path d="M120 308h400" stroke="#14181a" strokeWidth="10" strokeLinecap="round" opacity="0.55" />
      </g>

      {before && (
        <g fill="none" stroke="#5c666b" strokeLinecap="round">
          <path d="M138 142l74 18M244 132l44 25M362 143l94 15" strokeWidth="5" />
          <path d="M164 196l106-16M310 201l66-22M418 193l82-12" strokeWidth="4" opacity="0.85" />
          <circle cx="432" cy="156" r="24" strokeWidth="5" opacity="0.75" />
          <circle cx="438" cy="154" r="13" strokeWidth="3" opacity="0.55" />
          <path d="M204 118c20 24 52 20 68 42" stroke="#14181a" strokeWidth="4" opacity="0.5" />
          <path d="M112 229c54 10 120 8 176-2M356 230c58 7 116 5 166-4" strokeWidth="4" opacity="0.45" />
        </g>
      )}

      {during && (
        <g>
          <path d="M96 168h190l-24 50H54z" fill="#eef0ec" opacity="0.55" />
          <g fill="#ffffff" stroke="#14181a" strokeWidth="4">
            <path d="M118 125l118 18-8 24-118-18z" />
            <path d="M410 126l104 15-7 23-104-15z" />
          </g>
          <g transform="translate(284 106) rotate(-7)">
            <rect width="112" height="60" rx="9" fill="#14181a" />
            <rect x="15" y="13" width="82" height="13" rx="6.5" fill="#eef0ec" />
            <path d="M20 42h72" stroke="#eef0ec" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
          </g>
          <g fill="#5c666b" opacity="0.55">
            <circle cx="244" cy="188" r="5" />
            <circle cx="274" cy="199" r="4" />
            <circle cx="382" cy="188" r="5" />
            <circle cx="418" cy="201" r="3.5" />
            <circle cx="352" cy="209" r="3" />
          </g>
        </g>
      )}

      {after && (
        <g>
          <path d="M122 148c88-18 272-19 392 2" fill="none" stroke="#eef0ec" strokeWidth="5" strokeLinecap="round" opacity="0.38" />
          <path d="M145 184h350" stroke="#eef0ec" strokeWidth="4" strokeLinecap="round" opacity="0.2" />
          <g transform="translate(424 92)">
            <ellipse cx="62" cy="82" rx="54" ry="13" fill="#ffffff" stroke="#14181a" strokeWidth="5" />
            <ellipse cx="62" cy="79" rx="33" ry="7" fill="none" stroke="#5c666b" strokeWidth="3" opacity="0.55" />
            <path d="M35 61c-6-28 15-42 27-20 9-24 39-16 33 11 18-8 29 15 13 27-18 11-61 5-73-18z" fill="#5c666b" opacity="0.72" />
          </g>
          <g transform="translate(122 106)">
            <rect x="18" y="36" width="66" height="48" rx="8" fill="#ffffff" stroke="#14181a" strokeWidth="5" />
            <path d="M84 52h18c13 0 13 22 0 22H84" fill="none" stroke="#14181a" strokeWidth="5" />
            <path d="M34 22c-7-11 7-13 0-24M54 22c-7-11 7-13 0-24M74 22c-7-11 7-13 0-24" fill="none" stroke="#5c666b" strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>
      )}
    </svg>
  );
}

const stages: JobPhotoStage[] = [
  {
    id: "before",
    label: "Before",
    days: "day 1",
    work: "marked the worn counter",
    alt: "Drawn sample of a worn restaurant counter before repair",
    visual: <StageArtwork stage="before" />,
  },
  {
    id: "during",
    label: "During",
    days: "day 2",
    work: "sanded and resealed the surface",
    alt: "Drawn sample of the counter being sanded and sealed",
    visual: <StageArtwork stage="during" />,
  },
  {
    id: "after",
    label: "After",
    days: "day 4",
    work: "refitted and wiped down",
    alt: "Drawn sample of the finished counter in use",
    visual: <StageArtwork stage="after" />,
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "19%" }}>
      <ThreeStageJobPhotos stages={stages} title="Counter repair" note="drawn sample" autoDemo />
    </div>
  );
}
