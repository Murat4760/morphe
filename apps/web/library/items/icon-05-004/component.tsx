"use client";

import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import FlowerIcon from "./FlowerIcon";
import DaisyIcon from "./DaisyIcon";
import SunflowerIcon from "./SunflowerIcon";
import CherryBlossomIcon from "./CherryBlossomIcon";
import PottedPlantIcon from "./PottedPlantIcon";
import ButterflyIcon from "./ButterflyIcon";
import LeafIcon from "./LeafIcon";
import "./garden-terrace-doodles.css";

type IconType = ComponentType<SVGProps<SVGSVGElement> & { animated?: boolean }>;
const topIcons: IconType[] = [FlowerIcon, DaisyIcon, SunflowerIcon, CherryBlossomIcon];
const bottomIcons: IconType[] = [PottedPlantIcon, ButterflyIcon, LeafIcon];

export default function GardenTerraceDoodles({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const scale = width ? Math.max(0.82, Math.min(1.55, width / 280)) : 1;
  const size = Math.round(31 * scale);

  return (
    <section ref={rootRef} className={`gtd ${className}`.trim()} aria-label="Garden terrace opening">
      <div className="gtd-card">
        <div className="gtd-row" aria-hidden="true">{topIcons.map((Icon, index) => <Icon key={index} width={size} height={size} />)}</div>
        <div className="gtd-note">
          <p>Terrace note</p>
          <h2>Garden tables are open</h2>
          <span>Lunch outside from 11:30 each day, weather permitting.</span>
        </div>
        <div className="gtd-row gtd-bottom" aria-hidden="true">{bottomIcons.map((Icon, index) => <Icon key={index} width={size} height={size} />)}</div>
      </div>
    </section>
  );
}
