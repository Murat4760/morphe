"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Play, XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

import "./webm"
import type {} from "./kitchen-oven.webm"

type AnimationStyle =
  | "from-bottom"
  | "from-center"
  | "from-top"
  | "from-left"
  | "from-right"
  | "fade"
  | "top-in-bottom-out"
  | "left-in-right-out"

interface HeroVideoProps {
  animationStyle?: AnimationStyle
  videoSrc: string
  thumbnailSrc: string
  thumbnailAlt?: string
  transcript?: string
  className?: string
}

const animationVariants = {
  "from-bottom": {
    initial: { y: "100%", opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: "100%", opacity: 0 },
  },
  "from-center": {
    initial: { scale: 0.5, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.5, opacity: 0 },
  },
  "from-top": {
    initial: { y: "-100%", opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: "-100%", opacity: 0 },
  },
  "from-left": {
    initial: { x: "-100%", opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: "-100%", opacity: 0 },
  },
  "from-right": {
    initial: { x: "100%", opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: "100%", opacity: 0 },
  },
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  "top-in-bottom-out": {
    initial: { y: "-100%", opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: "100%", opacity: 0 },
  },
  "left-in-right-out": {
    initial: { x: "-100%", opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: "100%", opacity: 0 },
  },
}

export function HeroVideoDialog({
  animationStyle = "from-center",
  videoSrc,
  thumbnailSrc,
  thumbnailAlt = "Video thumbnail",
  transcript,
  className,
}: HeroVideoProps) {
  const [isVideoOpen, setIsVideoOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const transcriptId = useId()
  const reduced = useReducedMotion()
  const selectedAnimation = animationVariants[reduced ? "fade" : animationStyle]
  useEffect(() => {
    if (isVideoOpen && window.matchMedia("(pointer: fine)").matches) {
      closeButton.current?.focus({ preventScroll: true })
    }
  }, [isVideoOpen])

  const close = () => {
    setIsVideoOpen(false)
    trigger.current?.focus()
  }

  return (
    <div className={cn("relative @container", className)}>
      <button
        ref={trigger}
        tabIndex={isVideoOpen ? -1 : 0}
        aria-expanded={isVideoOpen}
        type="button"
        aria-label="Play video"
        className="group relative block w-full cursor-pointer border-0 bg-transparent p-0"
        onClick={() => setIsVideoOpen(true)}
      >
        <img
          src={thumbnailSrc}
          alt={thumbnailAlt}
          width={1920}
          height={1080}
          className="aspect-video w-full rounded-md border object-cover shadow-lg transition-[filter] duration-200 ease-out group-hover:brightness-[0.8]"
        />
        <div className="absolute inset-0 flex scale-[0.9] items-center justify-center rounded-2xl transition-transform duration-200 ease-out motion-safe:group-hover:scale-100">
          <div className="bg-primary/10 flex size-[min(30cqw,7rem)] items-center justify-center rounded-full backdrop-blur-md">
            <div
              className={`from-primary/30 to-primary relative flex size-[72%] scale-100 items-center justify-center rounded-full bg-linear-to-b shadow-md transition-transform duration-200 ease-out motion-safe:group-hover:scale-[1.2]`}
            >
              <Play
                className="size-2/5 scale-100 fill-white text-white transition-transform duration-200 ease-out motion-safe:group-hover:scale-105"
                style={{
                  filter:
                    "drop-shadow(0 4px 3px rgb(0 0 0 / 0.07)) drop-shadow(0 2px 2px rgb(0 0 0 / 0.06))",
                }}
              />
            </div>
          </div>
        </div>
      </button>
      <AnimatePresence>
        {isVideoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            role="dialog"
            aria-modal="true"
            aria-label={thumbnailAlt}
            onKeyDown={(e) => {
              if (e.key === "Escape") close()
            }}
            onClick={(e) => { if (e.target === e.currentTarget) close() }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-primary/50 backdrop-blur-md"
          >
            <motion.div
              {...selectedAnimation}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="relative aspect-video w-full max-w-4xl"
            >
              <motion.button ref={closeButton} type="button" aria-label="Close video" onClick={close}
                className="absolute right-2 top-2 z-10 rounded-full bg-primary p-2 text-white ring-1 focus-visible:outline-white">
                <XIcon className="size-5" />
              </motion.button>
              <div className="relative isolate z-1 size-full overflow-hidden rounded-2xl border-2 border-white">
                {/\.(webm|mp4)(?:[?#]|$)/i.test(videoSrc) ? (
                  <video aria-label={thumbnailAlt} aria-describedby={transcript ? transcriptId : undefined} className="size-full" src={videoSrc} controls autoPlay muted playsInline />
                ) : <iframe
                  src={videoSrc}
                  title="Hero Video player"
                  className="mt-0 size-full rounded-2xl"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                ></iframe>}
                {transcript ? (
                  <p id={transcriptId} className="pointer-events-none absolute bottom-10 left-2 right-2 z-10 rounded-md bg-black/75 px-2 py-1 text-left text-[clamp(0.55rem,2.4cqw,0.75rem)] leading-snug text-white">
                    Transcript: {transcript}
                  </p>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
