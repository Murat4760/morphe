"use client";

import type { ReactNode } from "react";

import "./light-leak.css";

export interface LightLeakProps {
  children: ReactNode;
  still?: boolean;
  pauseLabel?: ReactNode;
  className?: string;
  groupClassName?: string;
  labelClassName?: string;
}

const join = (...classes: Array<string | false | undefined>) => classes.filter(Boolean).join(" ");

export default function LightLeak({
  children,
  still = false,
  pauseLabel = "Pause",
  className,
  groupClassName,
  labelClassName,
}: LightLeakProps) {
  return (
    <section className={join("look-leak-group", groupClassName)}>
      <figure className={join("look-leak", still && "look-leak-still", className)}>{children}</figure>
      {pauseLabel === null ? null : (
        <label className={join("look-leak-pause switch", labelClassName)}>
          <input type="checkbox" /> {pauseLabel}
        </label>
      )}
    </section>
  );
}
