"use client";

import { TicketPercent, XIcon } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

import "./countdown.css";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

type SeasonalCountdownStripProps = {
  title: string;
  description: string;
  actionLabel: string;
  endDate: Date;
  onAction?: () => void;
  onClose?: () => void;
  className?: string;
};

const zeroTimeLeft: TimeLeft = {
  days: 0,
  hours: 0,
  isExpired: false,
  minutes: 0,
  seconds: 0,
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function SeasonalCountdownStrip({
  title,
  description,
  actionLabel,
  endDate,
  onAction,
  onClose,
  className,
}: SeasonalCountdownStripProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(zeroTimeLeft);
  const standaloneReduced = useStandaloneReducedMotion(rootRef);
  const endTime = endDate.getTime();

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const difference = endTime - now.getTime();

      if (difference <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          isExpired: true,
          minutes: 0,
          seconds: 0,
        });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        days,
        hours,
        isExpired: false,
        minutes,
        seconds,
      });
    };

    // Calculate immediately and then every second
    calculateTimeLeft();
    if (standaloneReduced !== false) return undefined;
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [endTime, standaloneReduced]);

  if (!isVisible || timeLeft.isExpired) return null;

  return (
    <div ref={rootRef} className={cn("seasonal-countdown-strip dark @container bg-muted px-4 py-3 text-foreground", className)}>
      <div className="flex gap-2 @min-[560px]:items-center">
        <div className="flex grow gap-3 @min-[560px]:items-center">
          <div
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 @max-[559px]:mt-0.5"
          >
            <TicketPercent className="opacity-80" size={16} />
          </div>
          <div className="flex grow flex-col justify-between gap-3 @min-[560px]:flex-row @min-[560px]:items-center">
            <div className="space-y-0.5">
              <p className="font-medium text-sm">{title}</p>
              <p className="text-muted-foreground text-sm">{description}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center divide-x divide-primary-foreground rounded-md bg-primary/15 text-sm tabular-nums">
                {timeLeft.days > 0 && (
                  <span className="flex h-8 items-center justify-center p-2">
                    {timeLeft.days}
                    <span className="text-muted-foreground">d</span>
                  </span>
                )}
                <span className="flex h-8 items-center justify-center p-2">
                  {timeLeft.hours.toString().padStart(2, "0")}
                  <span className="text-muted-foreground">h</span>
                </span>
                <span className="flex h-8 items-center justify-center p-2">
                  {timeLeft.minutes.toString().padStart(2, "0")}
                  <span className="text-muted-foreground">m</span>
                </span>
                <span className="flex h-8 items-center justify-center p-2">
                  {timeLeft.seconds.toString().padStart(2, "0")}
                  <span className="text-muted-foreground">s</span>
                </span>
              </div>
              <Button className="min-h-11 px-4 text-sm" onClick={onAction} size="sm" type="button">
                {actionLabel}
              </Button>
            </div>
          </div>
        </div>
        <Button
          aria-label="Close banner"
          className="group -my-1.5 -me-2 size-11 shrink-0 p-0 hover:bg-transparent"
          onClick={() => {
            setIsVisible(false);
            onClose?.();
          }}
          type="button"
          variant="ghost"
        >
          <XIcon
            aria-hidden="true"
            className="opacity-60 transition-opacity group-hover:opacity-100"
            size={16}
          />
        </Button>
      </div>
    </div>
  );
}
