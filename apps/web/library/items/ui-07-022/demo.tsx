"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Hero24 from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="hero24-demo">
      <style>{`.hero24-demo {
  container-type: inline-size;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #dcecf3;
}

.hero24-demo section {
  width: 100%;
  height: 100%;
  min-height: 100%;
}

.hero24-demo section::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: linear-gradient(90deg, rgb(238 240 236 / 88%) 0%, rgb(238 240 236 / 56%) 48%, rgb(238 240 236 / 10%) 100%);
}

.hero24-demo section > div {
  width: 100%;
  height: 100%;
  min-height: 100%;
  padding: 2cqw 3cqw 0;
}

.hero24-demo nav {
  width: 100%;
  max-width: none;
  min-height: 8cqw;
  padding: 1cqw 1cqw 1cqw 2.6cqw;
}

.hero24-demo nav > a:first-child {
  min-height: 6cqw;
  font-size: 4.4cqw;
  line-height: 1;
}

.hero24-demo nav > div {
  display: flex;
  gap: 2cqw;
}

.hero24-demo nav > div a {
  min-height: 6cqw;
  font-size: 4cqw;
  line-height: 1;
}

.hero24-demo nav > a:last-child {
  min-height: 6cqw;
  padding-inline: 2.6cqw;
  font-size: 4cqw;
  line-height: 1;
}

.hero24-demo nav + div {
  justify-content: flex-start;
  padding-top: 4cqw;
}

.hero24-demo h1 {
  max-width: 84cqw;
  font-size: 9cqw;
  line-height: .92;
}

.hero24-demo h1 + p {
  max-width: 72cqw;
  margin-top: 1.5cqw;
  font-size: 4.5cqw;
  line-height: 1.18;
}

.hero24-demo h1 + p + div {
  gap: 2cqw;
  margin-top: 1.8cqw;
}

.hero24-demo h1 + p + div a:first-child {
  min-height: 8cqw;
  padding-inline: 4cqw;
  font-size: 4.5cqw;
  line-height: 1;
}

.hero24-demo h1 + p + div a:last-child {
  width: 8cqw;
  height: 8cqw;
}

.hero24-demo h1 + p + div svg {
  width: 2.6cqw;
  height: 2.6cqw;
}
`}</style>
      {reducedFrame !== null && (
        <Hero24
          key={reducedFrame ? "resting" : "animated"}
          brandName="Kitchen"
          navLinks={[
            { label: "Menu", href: "#menu" },
            { label: "Hours", href: "#hours" },
            { label: "Map", href: "#map" },
          ]}
          headingLine1="Wood fired food"
          headingLine2Prefix="made with"
          headingHighlight="care"
          description="Warm bread, seasonal plates and supper at 19:00."
          primaryCtaLabel="Book a table"
          primaryCtaHref="#book"
          videoHref="#gallery"
          videoLabel="Open the gallery"
          loginLabel="Book"
          loginHref="#book"
          backgroundImage="/library/samples/09.webp"
          disableIntro={reducedFrame}
        />
      )}
    </div>
  );
}
