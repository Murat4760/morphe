"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import {
  BookmarkIcon,
  HeartIcon,
  LockPasswordIcon,
  Notebook01Icon,
  Settings01Icon,
  UserAdd01Icon,
  UserCircleIcon,
  UserSettings01Icon,
  type UserCircleIconHandle,
} from "./component";

type AccountIcon = typeof UserCircleIcon;

type AccountAction = {
  id: string;
  label: string;
  detail: string;
  Icon: AccountIcon;
};

const actions: AccountAction[] = [
  { id: "profile", label: "Profile", detail: "Name, phone and seating notes", Icon: UserCircleIcon },
  { id: "preferences", label: "Preferences", detail: "Allergen notes for the table", Icon: UserSettings01Icon },
  { id: "add", label: "Add guest", detail: "Share sign-in with one more guest", Icon: UserAdd01Icon },
  { id: "saved", label: "Saved", detail: "Window table for Friday", Icon: BookmarkIcon },
  { id: "favourites", label: "Favourites", detail: "Six dishes saved", Icon: HeartIcon },
  { id: "settings", label: "Settings", detail: "Messages and account settings", Icon: Settings01Icon },
  { id: "signin", label: "Sign in", detail: "Use a passcode next visit", Icon: LockPasswordIcon },
  { id: "notes", label: "Notes", detail: "Birthday request for 20:00", Icon: Notebook01Icon },
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const iconRefs = useRef<Record<string, UserCircleIconHandle | null>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [userInteracted, setUserInteracted] = useState(false);
  const [selected, setSelected] = useState(actions[0]);

  useEffect(() => {
    if (reducedFrame !== false || userInteracted) return undefined;
    let step = 0;
    let startTimer = 0;
    let stopTimer = 0;
    const play = () => {
      if (step >= actions.length) return;
      const id = actions[step].id;
      setActiveId(id);
      iconRefs.current[id]?.startAnimation();
      stopTimer = window.setTimeout(() => {
        iconRefs.current[id]?.stopAnimation();
        setActiveId((current) => (current === id ? null : current));
        step += 1;
        if (step < actions.length) startTimer = window.setTimeout(play, 20);
      }, 550);
    };
    startTimer = window.setTimeout(play, 200);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(stopTimer);
    };
  }, [reducedFrame, userInteracted]);

  const start = (id: string) => {
    setUserInteracted(true);
    setActiveId(id);
    iconRefs.current[id]?.startAnimation();
  };

  const stop = (id: string) => {
    iconRefs.current[id]?.stopAnimation();
    setActiveId((current) => (current === id ? null : current));
  };

  return (
    <div ref={rootRef} className="@container h-full w-full bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[2cqw]" aria-label="Guest account menu">
        <div className="flex items-baseline justify-between gap-[2cqw] border-b border-rail pb-[1.1cqw]">
          <h2 className="display text-[5.2cqw] leading-none">Guest account</h2>
          <p className="shrink-0 text-[3cqw] font-semibold leading-none text-steel">8 actions</p>
        </div>
        <nav className="mt-[1.5cqw]" aria-label="Guest account">
          <ul className="grid grid-cols-4 gap-[1.2cqw]">
            {actions.map(({ id, label, detail, Icon }) => {
              const active = activeId === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`flex h-[15.5cqw] min-h-11 w-full flex-col items-center justify-center gap-[0.7cqw] rounded-[1.2cqw] border px-[0.5cqw] text-center transition-colors duration-150 ease-out active:scale-[0.97] ${
                      active ? "border-ink bg-paper" : "border-rail bg-white hover:border-ink hover:bg-paper"
                    }`}
                    onMouseEnter={() => start(id)}
                    onMouseLeave={() => stop(id)}
                    onFocus={() => start(id)}
                    onBlur={() => stop(id)}
                    onClick={() => setSelected({ id, label, detail, Icon })}
                  >
                    <Icon
                      ref={(instance: UserCircleIconHandle | null) => {
                        iconRefs.current[id] = instance;
                      }}
                      aria-hidden="true"
                      size={24}
                      className="w-[7.5cqw] shrink-0 [&_svg]:h-auto [&_svg]:w-full"
                    />
                    <span className="max-w-full text-[3.2cqw] font-semibold leading-none">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto border-t border-rail pt-[1.2cqw]">
          <p className="text-[3.15cqw] font-bold leading-none">{selected.label}</p>
          <p role="status" className="mt-[0.55cqw] text-[3.15cqw] leading-snug text-steel">
            {selected.detail}
          </p>
        </div>
      </section>
    </div>
  );
}
