"use client";

import { animate, createScope, createTimeline, splitText, stagger } from "animejs";
import { useEffect, useRef, type AnchorHTMLAttributes } from "react";

export interface WavyMenuLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  label: string;
}

export default function WavyMenuLink({ label, className = "", ...props }: WavyMenuLinkProps) {
  const rootRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const scope = createScope({
      root,
      defaults: { ease: "inOut(3)", duration: 350 },
    });

    scope.add((scoped) => {
      if (!scoped) return undefined;
      const { methods } = scoped;
      const params = {
        split: splitText(root, { chars: true }),
        strength: 0,
      };

      const waveAnim = createTimeline({ id: "Wavy text timeline" })
        .add(
          params.split.chars,
          {
            id: "Wavy text letters wave",
            y: ["-50%", "50%"],
            duration: 500,
            loop: true,
            alternate: true,
            ease: "inOut(2)",
            autoplay: false,
            modifier: (value: number) => value * params.strength,
          },
          stagger(50),
        )
        .init()
        .seek(1000);

      scoped.add("onEnter", () => {
        const reducedStandalone =
          window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
          !root.closest("[data-preview-item]");
        if (reducedStandalone) return;
        animate(params, {
          id: "Wavy text strength in",
          strength: 1,
          onBegin: () => waveAnim.play(),
        });
      });

      scoped.add("onLeave", () => {
        animate(params, {
          id: "Wavy text strength out",
          strength: 0,
          onComplete: () => waveAnim.pause(),
        });
      });

      const onEnter = () => methods.onEnter();
      const onLeave = () => methods.onLeave();
      root.addEventListener("pointerenter", onEnter);
      root.addEventListener("pointerleave", onLeave);
      root.addEventListener("focus", onEnter);
      root.addEventListener("blur", onLeave);

      return () => {
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointerleave", onLeave);
        root.removeEventListener("focus", onEnter);
        root.removeEventListener("blur", onLeave);
      };
    });

    return () => scope.revert();
  }, [label]);

  return (
    <a
      ref={rootRef}
      className={`inline-block underline decoration-transparent underline-offset-[0.12em] transition-[color,text-decoration-color] duration-200 motion-reduce:hover:decoration-current motion-reduce:focus-visible:decoration-current ${className}`}
      {...props}
    >
      {label}
    </a>
  );
}
