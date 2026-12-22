"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "./component";

const stageWidth = 280;
const stageHeight = 154;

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

export default function Demo() {
  return (
    <Stage>
      <div className="flex h-full w-full items-center justify-center px-4">
        <div className="shelf w-[236px] p-2">
          <h2 className="display text-[17px] leading-none">Dinner for two</h2>
          <div className="mt-2">
            <label className="mb-0.5 block text-[11px] font-semibold leading-none" htmlFor="booking-phone-group">
              Phone number
            </label>
            <InputGroup className="h-11 border-2 bg-white">
              <InputGroupAddon align="inline-start" className="pl-2">
                <InputGroupText className="text-[12px] font-semibold text-ink">+44</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                aria-describedby="booking-phone-group-note"
                autoComplete="tel-national"
                className="min-w-0 text-[13px] font-medium"
                defaultValue="20 7946 0018"
                id="booking-phone-group"
                inputMode="tel"
                name="phone"
                placeholder="20 7946 0018…"
                spellCheck={false}
                type="tel"
              />
              <InputGroupAddon align="inline-end" className="pr-1.5">
                <InputGroupButton className="h-8 px-2 text-[11px] font-semibold">
                  Check
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <p className="mt-0.5 text-[10px] leading-tight text-steel" id="booking-phone-group-note">
              Used only for table updates.
            </p>
          </div>
        </div>
      </div>
    </Stage>
  );
}
