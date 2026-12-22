"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatedTimeline, type TimelineEvent } from "./component";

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

const events: TimelineEvent[] = [
  {
    id: "arrive",
    date: "18:00",
    title: "Guests arrive",
    description: "Welcome drink and olives in the side room.",
  },
  {
    id: "first",
    date: "18:30",
    title: "First course",
    description: "Mezze and warm bread come to the table.",
  },
  {
    id: "main",
    date: "19:15",
    title: "Main course",
    description: "Baked fish, salads and shared plates.",
  },
  {
    id: "tea",
    date: "21:00",
    title: "Baklava and tea",
    description: "The room stays yours until 22:00.",
  },
];

const timelineStyles = {
  lineColor: "#c9cec8",
  activeLineColor: "#14181a",
  dotColor: "#5c666b",
  activeDotColor: "#14181a",
  dotSize: "18px",
  titleColor: "#5c666b",
  activeTitleColor: "#14181a",
  descriptionColor: "#5c666b",
  dateColor: "#5c666b",
};

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .event-timeline-demo { padding-top: 8px; margin-left: 28px; width: 500px; }
        .event-timeline-demo > li > div:last-child { margin-bottom: 10px; }
        .event-timeline-demo > li:last-child > div:last-child { margin-bottom: 0; }
        .event-timeline-demo h3 { font-size: 23px; line-height: 1; letter-spacing: -0.02em; }
        .event-timeline-demo p { margin-top: 3px; font-size: 16px; line-height: 1.15; }
        .event-timeline-demo time { display: block; margin-top: 3px; font-size: 15px; line-height: 1; }
      `}</style>
      <div className="flex h-full items-start justify-start">
        <AnimatedTimeline
          className="event-timeline-demo"
          customEventRender={(event) => (
            <>
              <h3 className="font-semibold">{event.title}</h3>
              <p>{event.description}</p>
              <time dateTime={event.date}>{event.date}</time>
            </>
          )}
          events={events}
          initialActiveIndex={1}
          styles={timelineStyles}
        />
      </div>
    </Stage>
  );
}
