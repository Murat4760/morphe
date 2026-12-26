"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import Storefront from "./storefront";
import ShoppingBag from "./shopping-bag";
import Tag from "./tag";
import Gift from "./gift";
import Package from "./package";
import Truck from "./truck";
import Receipt from "./receipt";
import Wallet from "./wallet";
import type { AnimatedIconProps } from "./animated-icon";
import "./shopfront-icons.css";

const services: Array<{ label: string; Icon: ComponentType<AnimatedIconProps> }> = [
  { label: "Counter", Icon: Storefront },
  { label: "Bags", Icon: ShoppingBag },
  { label: "Offers", Icon: Tag },
  { label: "Gifts", Icon: Gift },
  { label: "Pickup", Icon: Package },
  { label: "Delivery", Icon: Truck },
  { label: "Receipts", Icon: Receipt },
  { label: "Payment", Icon: Wallet },
];

export default function ShopfrontIcons({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const scale = width ? Math.max(0.82, Math.min(1.8, width / 280)) : 1;
  const size = Math.round(30 * scale);

  return (
    <section ref={rootRef} className={`sfi ${className}`.trim()} aria-label="Shop services">
      <div className="sfi-strip">
        {services.map(({ label, Icon }) => (
          <div className="sfi-service" key={label}>
            <Icon aria-hidden="true" size={size} trigger="loop" weight="regular" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
