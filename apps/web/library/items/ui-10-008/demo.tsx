"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarCheck, Clock, Users, X } from "lucide-react";
import {
  FamilyDrawerAnimatedContent,
  FamilyDrawerAnimatedWrapper,
  FamilyDrawerButton,
  FamilyDrawerClose,
  FamilyDrawerContent,
  FamilyDrawerDescription,
  FamilyDrawerOverlay,
  FamilyDrawerPortal,
  FamilyDrawerRoot,
  FamilyDrawerSecondaryButton,
  FamilyDrawerTitle,
  FamilyDrawerTrigger,
  FamilyDrawerViewContent,
  useFamilyDrawer,
} from "./component";

function DefaultView() {
  const { setView } = useFamilyDrawer();
  return (
    <>
      <div className="mt-[2cqw]">
        <CalendarCheck aria-hidden="true" className="size-[5cqw] text-steel" />
        <FamilyDrawerTitle className="mt-[1.5cqw] text-[5cqw] leading-[1.15]">Book a table</FamilyDrawerTitle>
        <FamilyDrawerDescription className="mt-[1.2cqw] text-[3.8cqw] leading-[1.3]">
          Dinner from six, Tuesday to Saturday.
        </FamilyDrawerDescription>
      </div>
      <div className="mt-[2.5cqw] flex flex-col gap-[1.5cqw]">
        <FamilyDrawerButton className="h-[8.5cqw] gap-[2cqw] rounded-[2.5cqw] px-[3cqw] text-[4cqw]" onClick={() => setView("tonight")}>
          <Clock aria-hidden="true" className="size-[4.5cqw] text-steel" />
          Tonight, 8 pm
        </FamilyDrawerButton>
        <FamilyDrawerButton className="h-[8.5cqw] gap-[2cqw] rounded-[2.5cqw] px-[3cqw] text-[4cqw]" onClick={() => setView("tomorrow")}>
          <Users aria-hidden="true" className="size-[4.5cqw] text-steel" />
          Tomorrow, 7 pm
        </FamilyDrawerButton>
      </div>
    </>
  );
}

function ConfirmView() {
  const { setView } = useFamilyDrawer();
  return (
    <>
      <FamilyDrawerTitle className="mt-[4cqw] text-[5cqw] leading-[1.15]">Hold the table?</FamilyDrawerTitle>
      <FamilyDrawerDescription className="mt-[2cqw] text-[3.8cqw] leading-[1.3]">
        We keep it for ten minutes past the hour.
      </FamilyDrawerDescription>
      <div className="mt-[3cqw] flex flex-col gap-2">
        <FamilyDrawerSecondaryButton className="h-[8.5cqw] rounded-full bg-ink text-[4.2cqw] text-paper" onClick={() => setView("default")}>
          Confirm booking
        </FamilyDrawerSecondaryButton>
      </div>
    </>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<{ standalone: boolean; reduced: boolean } | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    setMode({
      standalone: Boolean(root && !root.closest("[data-preview-item]")),
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, []);

  const instant = Boolean(mode?.standalone && mode.reduced);

  return (
    <div ref={rootRef} className="@container flex h-full w-full flex-col items-center overflow-hidden bg-paper text-ink">
      <div ref={setContainer} />
      <p className="mt-[5cqw] font-mono text-[3.8cqw] font-semibold uppercase tracking-wide text-steel">Our kitchen</p>
      <p className="display mt-[1.5cqw] max-w-[14ch] text-center text-[6cqw] leading-none">Dinner, held for you</p>
      {container && mode ? (
        <FamilyDrawerRoot
          defaultOpen={mode.standalone}
          views={{ default: DefaultView, tonight: ConfirmView, tomorrow: ConfirmView }}
        >
          <FamilyDrawerTrigger asChild>
            <button
              type="button"
              className="mt-[4cqw] rounded-full border border-ink bg-ink px-[5cqw] py-[2.2cqw] text-[4cqw] font-semibold text-paper"
            >
              Book a table
            </button>
          </FamilyDrawerTrigger>
          <FamilyDrawerPortal container={container}>
            <FamilyDrawerOverlay className="z-[1] bg-black/20 pointer-events-none" />
            <FamilyDrawerContent
              instant={instant}
              className="z-[2] inset-x-[3cqw] bottom-[calc(56px+2cqw)] max-w-[min(361px,88cqw)] rounded-[5cqw]"
            >
              <FamilyDrawerAnimatedWrapper className="px-[4cqw] pt-[2cqw] pb-[3cqw]">
                <FamilyDrawerClose className="top-[3cqw] right-[4cqw] h-[6cqw] w-[6cqw]">
                  <X aria-hidden="true" className="size-[3cqw]" />
                </FamilyDrawerClose>
                <FamilyDrawerAnimatedContent>
                  <FamilyDrawerViewContent />
                </FamilyDrawerAnimatedContent>
              </FamilyDrawerAnimatedWrapper>
            </FamilyDrawerContent>
          </FamilyDrawerPortal>
        </FamilyDrawerRoot>
      ) : null}
    </div>
  );
}
