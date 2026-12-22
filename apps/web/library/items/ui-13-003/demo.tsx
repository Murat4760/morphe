"use client";

import { useState } from "react";
import { Input } from "./component";

export default function Demo() {
  const [phone, setPhone] = useState("020 7946 0018");
  const [changed, setChanged] = useState(false);
  const digits = phone.replace(/\D/g, "");
  const error = changed && digits.length < 11 ? "Enter all 11 digits." : "";

  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 bottom-16 top-0 flex items-center justify-center px-[5cqw]">
        <div className="shelf w-[84cqw] p-[3.5cqw]">
          <h2 className="display text-[6cqw] leading-none">Friday dinner</h2>
          <div className="mt-[2.5cqw]">
            <label className="block text-[3.9cqw] font-semibold" htmlFor="booking-phone">Phone number</label>
            <Input
              aria-describedby="booking-phone-error"
              aria-invalid={error ? true : undefined}
              autoComplete="tel"
              className="mt-[1cqw] h-[10cqw] rounded-[1.8cqw] border-[0.4cqw] px-[2.5cqw] text-[4.2cqw] md:text-[4.2cqw]"
              id="booking-phone"
              inputMode="tel"
              name="phone"
              onChange={(event) => {
                setChanged(true);
                setPhone(event.target.value);
              }}
              placeholder="020 7946 0018…"
              type="tel"
              value={phone}
            />
            <p className="mt-[1cqw] min-h-[4cqw] text-[3.4cqw] font-semibold leading-[1.2]" id="booking-phone-error">{error}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
