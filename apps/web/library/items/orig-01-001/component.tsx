"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

type ConnectionNoticeProps = {
  forcedOffline?: boolean | null;
  offlineTitle?: string;
  offlineMessage?: string;
  onlineTitle?: string;
  onlineMessage?: string;
  onlineSeconds?: number;
  className?: string;
};

function subscribeToConnection(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function readOffline() {
  return !window.navigator.onLine;
}

function readServerOffline() {
  return false;
}

function useBrowserOffline() {
  return useSyncExternalStore(subscribeToConnection, readOffline, readServerOffline);
}

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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

export default function ConnectionNotice({
  forcedOffline = null,
  offlineTitle = "You are offline",
  offlineMessage = "Your entries are kept.",
  onlineTitle = "Back online",
  onlineMessage = "",
  onlineSeconds = 3,
  className = "",
}: ConnectionNoticeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const browserOffline = useBrowserOffline();
  const offline = forcedOffline ?? browserOffline;
  const reduced = usePreviewReducedMotion(rootRef);
  const sawOffline = useRef(false);
  const [backOnline, setBackOnline] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let leaveTimer = 0;
    let hideTimer = 0;

    if (offline) {
      sawOffline.current = true;
      setBackOnline(false);
      setLeaving(false);
    } else if (sawOffline.current) {
      sawOffline.current = false;
      setBackOnline(true);
      setLeaving(false);
      const hideMs = Math.max(0, onlineSeconds * 1000);
      leaveTimer = window.setTimeout(() => setLeaving(true), Math.max(0, hideMs - 240));
      hideTimer = window.setTimeout(() => {
        setBackOnline(false);
        setLeaving(false);
      }, hideMs);
    }

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, [offline, onlineSeconds]);

  const mode = offline ? "offline" : backOnline ? "online" : "hidden";

  useEffect(() => {
    if (reduced !== false || mode === "hidden") return undefined;
    const notice = noticeRef.current;
    if (!notice) return undefined;
    const entrance = notice.animate(
      [
        { opacity: 0, transform: "translateY(-0.7em)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => entrance.cancel();
  }, [reduced, mode]);

  useEffect(() => {
    if (reduced !== false || !leaving) return undefined;
    const notice = noticeRef.current;
    if (!notice) return undefined;
    const exit = notice.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-0.35em)" },
      ],
      { duration: 220, easing: "cubic-bezier(0.55, 0, 1, 0.45)" },
    );
    return () => exit.cancel();
  }, [reduced, leaving]);

  const online = mode === "online";

  return (
    <div ref={rootRef} aria-live="polite" aria-atomic="true" className={className}>
      {mode !== "hidden" && (
        <div
          ref={noticeRef}
          role={online ? "status" : "alert"}
          className={`flex items-center gap-[0.65em] rounded-[0.55em] border px-[0.75em] py-[0.65em] ${
            online ? "border-ink bg-plate text-ink" : "border-ink bg-ink text-paper"
          }`}
          style={{ fontSize: "inherit" }}
          data-connection-state={mode}
        >
          <span
            aria-hidden="true"
            className={`size-[0.65em] shrink-0 rounded-full ${online ? "bg-ink" : "bg-plate"}`}
          />
          <span className="min-w-0">
            <span className="block text-[1em] font-semibold leading-tight">
              {online ? onlineTitle : offlineTitle}
            </span>
            {(online ? onlineMessage : offlineMessage) && (
              <span className={`block text-[0.82em] leading-snug ${online ? "text-ink/75" : "text-paper/75"}`}>
                {online ? onlineMessage : offlineMessage}
              </span>
            )}
          </span>
        </div>
      )}
    </div>
  );
}
