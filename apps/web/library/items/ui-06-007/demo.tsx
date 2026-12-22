"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  FaEnvelope,
  FaFacebook,
  FaInstagram,
  FaMapMarkerAlt,
  FaPhone,
  FaTripadvisor,
  FaWhatsapp,
} from "react-icons/fa";
import SocialFlipButton, { type SocialItem } from "./component";

const stageWidth = 560;
const stageHeight = 308;

const items: SocialItem[] = [
  { letter: "C", icon: <FaWhatsapp />, label: "WhatsApp", href: "#whatsapp" },
  { letter: "O", icon: <FaInstagram />, label: "Instagram", href: "#instagram" },
  { letter: "N", icon: <FaFacebook />, label: "Facebook", href: "#facebook" },
  { letter: "T", icon: <FaPhone />, label: "Phone", href: "#phone" },
  { letter: "A", icon: <FaEnvelope />, label: "Email", href: "#email" },
  { letter: "C", icon: <FaMapMarkerAlt />, label: "Map", href: "#map" },
  { letter: "T", icon: <FaTripadvisor />, label: "Reviews", href: "#reviews" },
];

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

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [automatic, setAutomatic] = useState(true);
  const [demoHovered, setDemoHovered] = useState(false);

  useEffect(() => {
    if (reduced !== false || !automatic) return undefined;
    const start = window.setTimeout(() => setDemoHovered(true), 520);
    const interval = window.setInterval(() => setDemoHovered((current) => !current), 2100);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [automatic, reduced]);

  const stopDemo = () => setAutomatic(false);

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <Stage>
        <div className="flex h-full w-full flex-col items-center justify-center bg-paper px-5 text-center text-ink">
          <div>
            {reduced !== null && (
              <SocialFlipButton
                items={items}
                hovered={automatic && reduced === false ? demoHovered : undefined}
                className="p-0"
                itemClassName="h-14 w-14"
                frontClassName="text-[26px]"
                backClassName="text-[24px]"
              />
            )}
          </div>
          <p className="mt-6 max-w-[430px] text-[22px] font-semibold leading-snug text-steel">
            Bookings, opening hours and allergy questions.
          </p>
        </div>
      </Stage>
    </div>
  );
}
