"use client";

import { Stage } from "@/components/demos/demo-kit";
import { ShiftCard } from "@/components/demos/vendor/cult-ui/shift-card";

export default function ShiftCardDemo() {
  return (
    <Stage>
      <div className="flex flex-col items-center gap-4">
        <p className="text-t14 text-steel">Hover or tap the card.</p>
        <ShiftCard
          initial={false}
          className="border border-border"
          topContent={<p className="text-t16 font-semibold text-foreground">UI-10 Cult UI</p>}
          middleContent={<p className="text-center text-t16 text-foreground">Shift card</p>}
          bottomContent={
            <div className="rounded-xl border border-border bg-secondary p-4 text-t14 text-foreground">
              <p className="font-semibold">Details slide up</p>
              <p className="mt-1">The card grows on hover and tap, and shrinks back when you leave.</p>
            </div>
          }
        />
      </div>
    </Stage>
  );
}
