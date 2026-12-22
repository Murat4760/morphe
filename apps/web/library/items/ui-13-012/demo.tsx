"use client";

import { RaisedButton } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full flex-col items-center px-[5cqw] pt-[4cqw]">
        <h2 className="display whitespace-nowrap text-center text-[6cqw] leading-none">The counter at 19:30</h2>
        <p className="mt-[1.2cqw] text-center text-[4.2cqw] font-medium leading-snug text-steel">
          Four seats left tonight.
        </p>
        <div className="mt-[2.5cqw] flex flex-col items-center">
          <RaisedButton
            color="#f2c200"
            size="lg"
            className="h-[10cqw] min-h-11 min-w-11 rounded-[2cqw] px-[6cqw] text-[4.8cqw] font-semibold before:rounded-[2cqw]"
          >
            Book a table
          </RaisedButton>
        </div>
        <p className="mt-[2cqw] text-center font-mono text-[4cqw] font-semibold leading-none text-ink">
          Tables held 15 min · 000 000 0000
        </p>
      </div>
    </div>
  );
}
