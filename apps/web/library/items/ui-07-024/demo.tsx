"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { FeedbackComponent } from "./component";

const stageWidth = 560;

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

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ scale: 1, height: 292 });

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => {
      const scale = Math.max(0.1, el.clientWidth / stageWidth);
      setStage({
        scale,
        height: Math.max(180, (el.clientHeight - 64) / scale),
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stage.height, zoom: stage.scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [reply, setReply] = useState("");

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>('[data-feedback-thumb="up"]')?.click();
    }, 500);
    return () => window.clearTimeout(timer);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="feedback-demo h-full w-full">
      <Stage>
        <style>{`
          .feedback-stage .theme-injected {
            min-height: 100% !important;
            padding-left: 12px !important;
            padding-right: 12px !important;
          }
          .feedback-stage [data-feedback-modal] {
            padding: 14px 20px !important;
            border-radius: 18px !important;
          }
          .feedback-stage [data-feedback-modal] h2 {
            margin-bottom: 4px !important;
            font-size: 23px !important;
            line-height: 1.1 !important;
          }
          .feedback-stage [data-feedback-modal] h2 + p {
            margin-bottom: 12px !important;
            font-size: 15px !important;
            line-height: 1.25 !important;
          }
          .feedback-stage [data-feedback-modal] label {
            margin-bottom: 5px !important;
            font-size: 14px !important;
            line-height: 1.1 !important;
          }
          .feedback-stage [data-feedback-modal] textarea {
            height: 56px !important;
            padding: 10px 12px !important;
            font-size: 15px !important;
            line-height: 1.25 !important;
          }
          .feedback-stage [data-feedback-modal] form > * + * {
            margin-top: 10px !important;
          }
          .feedback-stage [data-feedback-modal] button[type="submit"] {
            min-height: 44px !important;
            padding: 9px 16px !important;
            font-size: 15px !important;
          }
          .feedback-stage [data-feedback-modal] [aria-label="Close feedback form"] {
            width: 38px !important;
            height: 38px !important;
          }
        `}</style>
        <div className="feedback-stage relative h-full w-full overflow-hidden">
          <p className="sr-only" aria-live="polite">{reply}</p>
          <FeedbackComponent
            onSubmit={({ rating }) => setReply(
              rating === "up"
                ? "Thanks, the kitchen will read your note."
                : "Thanks, we will use your note to improve.",
            )}
            reducedMotion={reducedFrame !== false}
          />
        </div>
      </Stage>
    </div>
  );
}
