"use client"

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react"

import { cn } from "@/lib/utils"

import "./marquee.css"

interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Optional CSS class name to apply custom styles
   */
  className?: string
  /**
   * Whether to reverse the animation direction
   * @default false
   */
  reverse?: boolean
  /**
   * Whether to pause the animation on hover
   * @default false
   */
  pauseOnHover?: boolean
  /**
   * Content to be displayed in the marquee
   */
  children: React.ReactNode
  /**
   * Whether to animate vertically instead of horizontally
   * @default false
   */
  vertical?: boolean
  /**
   * Number of times to repeat the content
   * @default 4
   */
  repeat?: number
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}: MarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [reducedStandalone, setReducedStandalone] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedStandalone(media.matches && !root.closest("[data-preview-item]"))
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  const animated = !reducedStandalone

  return (
    <div
      {...props}
      ref={rootRef}
      className={cn(
        "group flex gap-(--gap) overflow-hidden p-2 [--duration:40s] [--gap:1rem]",
        {
          "flex-row": !vertical,
          "flex-col": vertical,
        },
        className
      )}
    >
      {Array(repeat)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            aria-hidden={i > 0 ? true : undefined}
            className={cn(
              "flex shrink-0 justify-around gap-(--gap)",
              {
                "flex-row": !vertical,
                "flex-col": vertical,
                "animate-marquee": !vertical && animated,
                "animate-marquee-vertical": vertical && animated,
                "group-hover:[animation-play-state:paused]": pauseOnHover,
                "[animation-direction:reverse]": reverse,
              }
            )}
          >
            {children}
          </div>
        ))}
    </div>
  )
}
