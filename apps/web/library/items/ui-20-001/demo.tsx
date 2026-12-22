"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import StaffDirectory, { type StaffMember } from "./component";

const stageWidth = 560;
const stageHeight = 308;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

const members: StaffMember[] = [
  {
    name: "Ayla Demir",
    role: "Head chef",
    imageSrc: "/library/samples/11.webp",
    width: 1200,
    height: 900,
  },
  {
    name: "Mert Kaya",
    role: "Baker",
    imageSrc: "/library/samples/09.webp",
    width: 1200,
    height: 900,
  },
  {
    name: "Naz Arslan",
    role: "Floor lead",
    imageSrc: "/library/samples/06.webp",
    width: 1200,
    height: 900,
  },
  {
    name: "Emre Sahin",
    role: "Bar lead",
    imageSrc: "/library/samples/10.webp",
    width: 1200,
    height: 900,
  },
];

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .staff-demo > div { max-width: none; padding: 8px 10px 0; }
        .staff-demo h2 { font-size: 34px; line-height: 1; }
        .staff-demo .staff-dek { margin-top: 8px; font-size: 20px; line-height: 1.15; }
        .staff-demo ul { margin-top: 14px; gap: 10px; }
        .staff-demo li > div { margin-top: 8px; }
        .staff-demo h3 { font-size: 23px; line-height: 1.05; letter-spacing: -0.02em; }
        .staff-demo .staff-role { margin-top: 3px; font-size: 18px; line-height: 1.05; }
      `}</style>
      <div className="flex h-full items-center justify-center">
        <div className="staff-demo w-full">
        <StaffDirectory
          title="Meet the team"
          description="Kitchen, oven and floor."
          members={members}
        />
        </div>
      </div>
    </Stage>
  );
}
