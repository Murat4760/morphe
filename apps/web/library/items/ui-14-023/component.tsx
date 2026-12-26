"use client";

import { motion } from "motion/react";
import { useState } from "react";

import { cn } from "@/lib/utils";

interface NoticeCardProps {
  acceptText?: string;
  acceptedText?: string;
  title?: string;
  description?: string;
  accepted?: boolean;
  defaultAccepted?: boolean;
  onAcceptedChange?: (accepted: boolean) => void;
  className?: string;
}

export default function NoticeCard({
  acceptText = "Accept",
  acceptedText = "Noted",
  title = "To your attention!",
  description = "Due to severe weather conditions, we will be closed from 11th to 14th of January.",
  accepted,
  defaultAccepted = false,
  onAcceptedChange,
  className,
}: NoticeCardProps) {
  const [uncontrolledAccepted, setUncontrolledAccepted] = useState<boolean>(defaultAccepted);
  const isAccepted = accepted ?? uncontrolledAccepted;

  const handleClick = () => {
    const next = !isAccepted;
    if (accepted === undefined) setUncontrolledAccepted(next);
    onAcceptedChange?.(next);
  };

  const bgClass = isAccepted
    ? "bg-[var(--notice-green-soft)]"
    : "bg-linear-to-r from-muted via-muted to-[var(--notice-green-wash)]";

  return (
    <div
      className={cn("@container relative w-full [--notice-green:#2f6f4f] [--notice-green-deep:#214f39] [--notice-green-soft:#d7eadf] [--notice-green-wash:#edf5ef]", className)}
    >
      <motion.div
        className="absolute inset-0 rounded-4xl [corner-shape:squircle] bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_1px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.05),0_16px_32px_-12px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),inset_0_1px_0_rgb(255_255_255/0.08),0_16px_32px_-12px_rgb(0_0_0/0.6)] dark:bg-foreground/[0.06]"
        animate={{ scale: isAccepted ? 0.97 : 1 }}
        transition={{
          duration: 0.5,
          ease: "easeInOut",
          repeat: 1,
          repeatType: "reverse",
        }}
      />

      <div className="relative z-10 w-full rounded-4xl [corner-shape:squircle] border-0 bg-transparent p-[4cqw] text-center text-card-foreground">
        <div className="flex flex-col items-center">
          <svg
            className="size-[9cqw] text-[var(--notice-green-deep)]"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 246.027 246.027"
            aria-hidden="true"
          >
            <path
              d="M242.751,196.508L143.937,25.358c-4.367-7.564-12.189-12.081-20.924-12.081c-8.735,0-16.557,4.516-20.924,12.081
            L3.276,196.508c-4.368,7.564-4.368,16.596,0,24.161s12.189,12.081,20.924,12.081h197.629c8.734,0,16.556-4.516,20.923-12.08
            C247.119,213.105,247.118,204.073,242.751,196.508z M123.014,204.906c-8.672,0-15.727-7.055-15.727-15.727
            c0-8.671,7.055-15.726,15.727-15.726s15.727,7.055,15.727,15.726C138.74,197.852,131.685,204.906,123.014,204.906z M138.847,137.68
            c0,8.73-7.103,15.833-15.833,15.833s-15.833-7.103-15.833-15.833V65.013c0-4.142,3.358-7.5,7.5-7.5h16.667
            c4.143,0,7.5,3.358,7.5,7.5V137.68z"
            />
          </svg>

          <h2 className="mt-[1.4cqw] text-[5.6cqw] font-semibold leading-tight text-balance">{title}</h2>

          <p className="mt-[1cqw] text-[4.5cqw] leading-[1.25] text-muted-foreground text-pretty">{description}</p>

          <button
            type="button"
            aria-pressed={isAccepted}
            aria-label={isAccepted ? acceptedText : acceptText}
            onClick={handleClick}
            className={cn(
              "relative mt-[2.2cqw] flex h-[18.3cqw] min-h-[44px] w-full cursor-pointer items-center rounded-[2.5cqw] [corner-shape:squircle] px-[0.8cqw] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
              bgClass,
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-[15cqw] min-h-[36px] w-1/2 transform rounded-[1.5cqw] bg-card shadow-sm transition-transform duration-500",
                isAccepted && "translate-x-full",
              )}
            />

            <span
              className={cn(
                "absolute right-[1.8cqw] flex transform items-center gap-[0.8cqw] text-[4.7cqw] font-semibold text-[var(--notice-green-deep)] transition-transform duration-500",
                isAccepted ? "opacity-0" : "opacity-100",
              )}
            >
              <svg
                className="size-[5cqw]"
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 48 48"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m24 8-2.83 2.83L32.34 22H8v4h24.34L21.17 37.17 24 40l16-16z"
                />
              </svg>
              {acceptText}
            </span>
            <span
              className={cn(
                "absolute left-[1.8cqw] text-[4.7cqw] font-semibold text-[var(--notice-green-deep)] transition-opacity duration-300",
                isAccepted ? "opacity-100" : "opacity-0",
              )}
            >
              {acceptedText}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
