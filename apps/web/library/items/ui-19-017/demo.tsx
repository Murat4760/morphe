"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { isValidPhoneNumber } from "react-phone-number-input";
import CountryCodePhoneField from "./component";

const fullPhone = "+442079460018";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interrupted = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [phone, setPhone] = useState("");
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (reduced === null) return undefined;
    if (reduced) {
      const still = window.setTimeout(() => {
        setPhone(fullPhone);
        setComplete(true);
      }, 0);
      return () => window.clearTimeout(still);
    }

    let position = 1;
    let interval = 0;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        if (interrupted.current) {
          window.clearInterval(interval);
          return;
        }
        position += 1;
        setPhone(fullPhone.slice(0, position));
        if (position >= fullPhone.length) {
          window.clearInterval(interval);
          setComplete(true);
        }
      }, 72);
    }, 260);

    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [reduced]);

  const valid = phone ? isValidPhoneNumber(phone) : false;

  return (
    <div ref={rootRef} data-phone-demo className="@container flex h-full w-full items-center overflow-hidden bg-paper pb-[20%] text-ink" style={{ boxSizing: "border-box" }}>
      <style>{`
        [data-phone-demo] [data-slot="label"] { font-size: 4.1cqw; line-height: 1.2; }
        [data-phone-demo] [data-slot="phone-input"] { height: 15.8cqw; font-size: 4.25cqw; padding-inline: 3cqw; }
        [data-phone-demo] [data-slot="country-select"] { min-width: 17cqw; padding-inline: 2.3cqw 1.5cqw; }
        [data-phone-demo] [data-slot="country-select"] > div:first-child { gap: 1cqw; }
        [data-phone-demo] [data-slot="country-select"] svg { width: 3.8cqw; height: 3.8cqw; }
        [data-phone-demo] [data-slot="country-select"] .w-5 { width: 4.8cqw; }
      `}</style>
      <section className="shelf mx-auto w-[86cqw] px-[4.2cqw] py-[1.8cqw]" aria-labelledby="callback-title">
        <h2 id="callback-title" className="display text-[5.2cqw] leading-none">
          Booking callback
        </h2>
        <div className="mt-[1.6cqw]">
          <CountryCodePhoneField
            id="callback-phone"
            name="phone"
            label="Phone number"
            defaultCountry="GB"
            value={phone}
            onChange={(value) => {
              interrupted.current = true;
              setPhone(value);
              setComplete(false);
            }}
            describedBy="callback-note"
            invalid={Boolean(phone && complete && !valid)}
            placeholder="020 7946 0018"
          />
        </div>
        <p id="callback-note" className="mt-[1.5cqw] text-[3.65cqw] leading-snug text-steel" aria-live="polite">
          {phone && complete && !valid ? "Check the number before we call." : "We call 12:00–18:00. Line 020 7946 0018."}
        </p>
        <p className="mt-[1.4cqw] border-t border-rail pt-[1.7cqw] text-[3.55cqw] leading-snug text-steel">
          Set lunch £35 · dairy and nuts · 12:00–15:00
        </p>
      </section>
    </div>
  );
}
