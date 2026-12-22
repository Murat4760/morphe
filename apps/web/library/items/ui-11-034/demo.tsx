"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatedBeam } from "./component";

const stageWidth = 280;
const stageHeight = 154;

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

export default function Demo() {
  const beamBoxRef = useRef<HTMLDivElement>(null);
  const orderRef = useRef<HTMLSpanElement>(null);
  const kitchenRef = useRef<HTMLSpanElement>(null);
  const pickupRef = useRef<HTMLSpanElement>(null);

  const steps = [
    { ref: orderRef, number: "1", label: "Order" },
    { ref: kitchenRef, number: "2", label: "Kitchen" },
    { ref: pickupRef, number: "3", label: "Pickup" },
  ];

  return (
    <Stage>
      <div className="flex h-full w-full flex-col bg-paper px-[10px] pt-[9px] text-ink">
        <div className="flex items-center justify-end gap-2">
          <p className="text-[11px] font-semibold leading-none text-steel">12:00–22:30</p>
        </div>
        <div className="shelf mt-[8px] flex-1 px-[10px] py-[8px]">
          <h2 className="display text-[19px] leading-none">Order, kitchen, pickup</h2>
          <div ref={beamBoxRef} className="relative mt-[5px] h-[74px]">
            <AnimatedBeam
              containerRef={beamBoxRef}
              fromRef={orderRef}
              toRef={kitchenRef}
              curvature={18}
              duration={1.8}
              repeatDelay={0.1}
              pathColor="#c9cec8"
              pathOpacity={0.45}
              gradientStartColor="#f2c200"
              gradientStopColor="#1f2421"
              pathWidth={2}
            />
            <AnimatedBeam
              containerRef={beamBoxRef}
              fromRef={kitchenRef}
              toRef={pickupRef}
              curvature={18}
              duration={1.8}
              delay={0}
              repeatDelay={0.1}
              pathColor="#c9cec8"
              pathOpacity={0.45}
              gradientStartColor="#f2c200"
              gradientStopColor="#1f2421"
              pathWidth={2}
            />
            <div className="relative z-10 flex h-full justify-between px-[12px] pt-[7px]">
              {steps.map((step) => (
                <div className="flex w-[62px] flex-col items-center" key={step.label}>
                  <span
                    ref={step.ref}
                    className="flex size-[34px] items-center justify-center rounded-full border border-rail bg-white text-[14px] font-bold shadow-sm"
                  >
                    {step.number}
                  </span>
                  <span className="mt-[5px] text-[14px] font-semibold leading-none">{step.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
