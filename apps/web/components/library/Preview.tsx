"use client";

import Image from "next/image";
import { Component, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { demos } from "@/library/index.generated";
import type { Item } from "@/library/types";
import { useLiveWebgl } from "./live-webgl";
import { usePreviewActivity } from "./preview-activity";

type BoundaryProps = { children: ReactNode; item: Item; onRecover?: () => void; onError?: () => void };
type BoundaryState = { failed: boolean };

export class PreviewErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  recover = () => {
    this.props.onRecover?.();
    this.setState({ failed: false });
  };

  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-paper p-4 text-center" data-preview-error={this.props.item.id}>
          <div className="shelf max-w-[260px] p-4">
            <p className="font-semibold">This preview is unavailable.</p>
            <p className="mt-1 text-t14 text-steel">{this.props.item.id} {this.props.item.name}</p>
            {this.props.onRecover && (
              <button type="button" className="btn btn-ghost mt-3 min-h-[36px] px-3 py-1 text-t14" onClick={this.recover}>
                Show loop
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

function useVisible(ref: React.RefObject<HTMLDivElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setVisible(entry.intersectionRatio >= 0.25);
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
}

export function LiveDemo({ item, qaBreakable = false }: { item: Item; qaBreakable?: boolean }) {
  const [Component, setComponent] = useState<ComponentType | null>(null);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const loader = demos[item.id];

  useEffect(() => {
    if (!loader) return undefined;
    let alive = true;
    loader()
      .then((mod) => {
        if (alive) setComponent(() => mod.default);
      })
      .catch((error: unknown) => {
        if (alive) setLoadError(error instanceof Error ? error : new Error(String(error)));
      });
    return () => {
      alive = false;
    };
  }, [item.id, loader]);

  if (!loader) throw new Error(`No demo is registered for ${item.id}`);
  if (loadError) throw loadError;
  if (
    qaBreakable &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("breakPreview") === item.id
  ) {
    throw new Error(`QA preview break requested for ${item.id}`);
  }
  if (!Component) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-paper text-t14 text-steel" data-preview-loading={item.id}>
        Loading preview
      </div>
    );
  }
  return <Component />;
}

function Poster({ item, priority = false }: { item: Item; priority?: boolean }) {
  return (
    <Image
      src={`/library/loops/${item.id.toLowerCase()}.webp`}
      alt=""
      fill
      unoptimized
      priority={priority}
      className="object-cover"
      data-preview-poster={item.id}
    />
  );
}

export default function Preview({ item, large = false }: { item: Item; large?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const visible = useVisible(rootRef);
  const reduced = useReducedMotion();
  const [replay, setReplay] = useState(0);
  const [started, setStarted] = useState(false);
  const [motionStopped, setMotionStopped] = useState(false);
  const [liveUnavailable, setLiveUnavailable] = useState(false);
  const { activeId, requestLive, releaseLive } = useLiveWebgl();
  const { activeIds, requestActivity, releaseActivity } = usePreviewActivity();
  const webgl = item.weight === "webgl";
  const continuous = webgl || item.trigger === "loop";
  const motionKnown = reduced !== null;
  const needsExplicitPlay = reduced === true && !started;
  const wantsMotion = motionKnown && visible && !needsExplicitPlay && !motionStopped;
  const automaticContinuous = continuous && !started;
  const activityActive = !automaticContinuous || activeIds.includes(item.id);
  const motionActive = wantsMotion && activityActive;
  const live = webgl && motionActive && activeId === item.id && reduced === false;
  const mounted = visible && motionActive && (!webgl || live);

  useEffect(() => {
    if (wantsMotion && automaticContinuous) requestActivity(item.id);
    else releaseActivity(item.id);
  }, [wantsMotion, automaticContinuous, item.id, requestActivity, releaseActivity]);

  useEffect(() => {
    return () => releaseActivity(item.id);
  }, [item.id, releaseActivity]);

  useEffect(() => {
    if ((!visible || reduced !== false || motionStopped) && webgl) releaseLive(item.id);
  }, [visible, reduced, motionStopped, webgl, item.id, releaseLive]);

  useEffect(() => {
    if (!webgl) return undefined;
    return () => releaseLive(item.id);
  }, [webgl, item.id, releaseLive]);

  const replayDemo = () => {
    // Loops and hover effects keep running, so pointing at them does not restart them.
    if (reduced === false && (item.trigger === "load" || item.trigger === "click")) setReplay((count) => count + 1);
  };
  const replayButton = () => {
    setStarted(true);
    setMotionStopped(false);
    setReplay((count) => count + 1);
  };
  const pauseMotion = () => {
    releaseLive(item.id);
    setMotionStopped(true);
  };
  const resumeMotion = () => {
    setStarted(true);
    setMotionStopped(false);
  };
  const toggleLive = () => {
    if (live) releaseLive(item.id);
    else {
      setStarted(true);
      setLiveUnavailable(false);
      requestLive(item.id);
    }
  };
  const markLiveUnavailable = () => {
    releaseLive(item.id);
    setLiveUnavailable(true);
  };
  const stopExplicitPlay = () => {
    releaseLive(item.id);
    setStarted(false);
    setMotionStopped(false);
  };

  const posterOnly = !motionActive;
  const controlClass = "btn absolute bottom-3 z-[60] min-h-[38px] px-3 py-1 text-t14";

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden bg-paper"
      style={{ contain: "paint", transform: "translateZ(0)" }}
      data-preview-item={item.id}
      data-preview-state={mounted || (webgl && motionActive && !live) ? "mounted" : "unmounted"}
      data-preview-weight={item.weight}
      onPointerEnter={replayDemo}
    >
      {!motionKnown || posterOnly ? (
        <>
          <Poster item={item} priority={large} />
          {needsExplicitPlay && (
            <button type="button" className={`${controlClass} left-3`} onClick={() => setStarted(true)}>
              Play
            </button>
          )}
          {motionStopped && (
            <button type="button" className={`${controlClass} left-3`} onClick={resumeMotion}>
              Resume
            </button>
          )}
        </>
      ) : webgl ? (
        live ? (
          <PreviewErrorBoundary item={item} key={`${item.id}-${replay}`} onError={markLiveUnavailable} onRecover={() => releaseLive(item.id)}>
            <LiveDemo item={item} qaBreakable />
          </PreviewErrorBoundary>
        ) : (
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={`/library/loops/${item.id.toLowerCase()}.webm`}
            poster={`/library/loops/${item.id.toLowerCase()}.webp`}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            data-loop-video={item.id}
          />
        )
      ) : (
        <PreviewErrorBoundary item={item} key={`${item.id}-${replay}`}>
          <LiveDemo item={item} qaBreakable />
        </PreviewErrorBoundary>
      )}
      {webgl && liveUnavailable && !live && !posterOnly && (
        <p className="plate absolute left-3 top-3 z-10 px-2 py-1 text-t14 font-semibold">Live preview unavailable; showing the loop.</p>
      )}

      {motionKnown && !posterOnly && continuous && reduced === false && (
        <button type="button" className={`${controlClass} left-3`} onClick={pauseMotion}>
          Pause
        </button>
      )}
      {motionKnown && !posterOnly && reduced === true && started && (
        <button type="button" className={`${controlClass} left-3`} onClick={stopExplicitPlay}>
          Stop
        </button>
      )}
      {motionKnown && !posterOnly && !webgl && (item.trigger === "load" || item.trigger === "click") && (
        <button type="button" className={`${controlClass} right-3`} onClick={replayButton}>
          Replay
        </button>
      )}
      {webgl && visible && reduced === false && !motionStopped && (
        <button
          type="button"
          className={`${controlClass} right-3`}
          onClick={toggleLive}
        >
          {live ? "Show loop" : "Run live"}
        </button>
      )}
    </div>
  );
}
