"use client"

import React, { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import "./meteors.css"

interface MeteorsProps {
  number?: number
  minDelay?: number
  maxDelay?: number
  minDuration?: number
  maxDuration?: number
  angle?: number
  className?: string
}

export const Meteors = ({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 215,
  className,
}: MeteorsProps) => {
  const hostRef = useRef<HTMLSpanElement>(null)
  const [meteorStyles, setMeteorStyles] = useState<Array<React.CSSProperties>>(
    []
  )
  const [reducedStandalone, setReducedStandalone] = useState<boolean | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedStandalone(media.matches && !host.closest("[data-preview-item]"))
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    const createStyles = (width: number) => {
      const styles = [...new Array(number)].map(() => ({
        "--angle": -angle + "deg",
        top: "-5%",
        left: `calc(0% + ${Math.floor(Math.random() * width)}px)`,
        animationDelay: Math.random() * (maxDelay - minDelay) + minDelay + "s",
        animationDuration:
          Math.floor(Math.random() * (maxDuration - minDuration) + minDuration) +
          "s",
      }))
      setMeteorStyles(styles)
    }

    createStyles(Math.max(1, host.clientWidth))
    const observer = new ResizeObserver(([entry]) => {
      createStyles(Math.max(1, entry.contentRect.width))
    })
    observer.observe(host)
    return () => observer.disconnect()
  }, [number, minDelay, maxDelay, minDuration, maxDuration, angle])

  const animated = reducedStandalone === false

  return (
    <span ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block overflow-hidden">
      {[...meteorStyles].map((style, idx) => (
        // Meteor Head
        <span
          key={idx}
          style={{ ...style }}
          className={cn(
            "pointer-events-none absolute size-0.5 rotate-(--angle) rounded-full bg-zinc-500 shadow-[0_0_0_1px_#ffffff10]",
            { "animate-meteor": animated },
            className
          )}
        >
          {/* Meteor Tail */}
          <div className="pointer-events-none absolute top-1/2 -z-10 h-px w-12.5 -translate-y-1/2 bg-linear-to-r from-zinc-500 to-transparent" />
        </span>
      ))}
    </span>
  )
}
