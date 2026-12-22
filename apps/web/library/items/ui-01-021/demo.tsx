"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Calendar, Clock, MapPin, Phone } from "lucide-react";
import ToolbarExpandable, { type ToolbarExpandableItem } from "./component";

const stageWidth = 560;
const stageHeight = 420;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => setScale(Math.max(0.1, element.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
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

const actionClass =
  "relative h-8 w-full scale-100 select-none appearance-none items-center justify-center rounded-lg border border-zinc-950/10 px-2 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:ring-2 active:scale-[0.98]";

const items: ToolbarExpandableItem[] = [
  {
    id: "hours",
    label: "Hours",
    title: <Clock className="h-5 w-5" />,
    content: (
      <div className="flex flex-col space-y-3">
        <div className="flex flex-col text-zinc-700">
          <span className="font-medium text-zinc-950">Today</span>
          <span>12:00–22:00</span>
        </div>
      </div>
    ),
  },
  {
    id: "address",
    label: "Address",
    title: <MapPin className="h-5 w-5" />,
    content: (
      <div className="flex flex-col space-y-3">
        <div className="flex flex-col text-zinc-700">
          <span className="font-medium text-zinc-950">Address</span>
          <span>12 Garden Lane</span>
        </div>
        <button className={actionClass} type="button">Get directions</button>
      </div>
    ),
  },
  {
    id: "booking",
    label: "Book",
    title: <Calendar className="h-5 w-5" />,
    content: (
      <div className="flex flex-col space-y-3">
        <div className="flex flex-col text-zinc-700">
          <span className="font-medium text-zinc-950">Next table</span>
          <span>Today at 19:30</span>
        </div>
        <button className={actionClass} type="button">Book a table</button>
      </div>
    ),
  },
  {
    id: "call",
    label: "Call",
    title: <Phone className="h-5 w-5" />,
    content: (
      <div className="flex flex-col space-y-3">
        <div className="flex flex-col text-zinc-700">
          <span className="font-medium text-zinc-950">Telephone</span>
          <span>000 000 0000</span>
        </div>
        <button className={actionClass} type="button">Call us</button>
      </div>
    ),
  },
];

export default function Demo() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      host.current?.querySelector<HTMLButtonElement>('button[aria-label="Hours"]')?.click();
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Stage>
      <div ref={host} className="absolute bottom-[114px] left-[104px] flex w-[352px] justify-center">
        <div style={{ transform: "scale(1.8)", transformOrigin: "bottom center" }}>
          <ToolbarExpandable items={items} />
        </div>
      </div>
    </Stage>
  );
}
