"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "./component";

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

const inputClass =
  "h-[38px] rounded-plate border border-rail bg-white px-[12px] text-[18px] leading-none outline-none transition-colors focus:border-ink aria-invalid:border-ink";

export default function Demo() {
  return (
    <div className="h-full w-full">
      <Stage>
        <div className="flex h-full items-center justify-center">
          <form className="w-[500px]" onSubmit={(event) => event.preventDefault()}>
            <FieldSet className="gap-0">
              <FieldLegend className="display mb-[10px] leading-none data-[variant=legend]:text-[30px]">Book a table</FieldLegend>
              <FieldGroup className="mt-0 gap-[10px]">
                <Field className="gap-[5px]">
                  <FieldLabel htmlFor="guest-name" className="text-[18px] font-semibold leading-none">
                    Name
                  </FieldLabel>
                  <input id="guest-name" name="name" type="text" autoComplete="name" defaultValue="Mara Chen" className={inputClass} />
                </Field>
                <Field className="gap-[5px]">
                  <FieldLabel htmlFor="guest-phone" className="text-[18px] font-semibold leading-none">
                    Phone
                  </FieldLabel>
                  <input
                    id="guest-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    defaultValue="020 7946 0018"
                    className={inputClass}
                  />
                  <FieldDescription className="text-[15px] leading-tight">We text you if the table is ready early.</FieldDescription>
                </Field>
                <Field className="gap-[5px]" data-invalid="true">
                  <FieldLabel htmlFor="guest-count" className="text-[18px] font-semibold leading-none">
                    Guests
                  </FieldLabel>
                  <input
                    id="guest-count"
                    name="guests"
                    type="number"
                    min="1"
                    max="8"
                    defaultValue="12"
                    aria-invalid="true"
                    aria-describedby="guest-count-error"
                    className={inputClass}
                  />
                  <FieldError id="guest-count-error" className="text-[15px] font-semibold leading-tight">
                    For 9 or more guests, call 020 7946 0100.
                  </FieldError>
                </Field>
              </FieldGroup>
            </FieldSet>
          </form>
        </div>
      </Stage>
    </div>
  );
}
