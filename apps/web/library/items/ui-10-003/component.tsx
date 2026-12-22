"use client"

import React, { useEffect, useMemo } from "react"
import { motion, useAnimation } from "motion/react"

export interface GradientStop {
  color: string
  position: number
}

export interface GradientType {
  stops: GradientStop[]
  centerX: number
  centerY: number
}

export interface GradientAnimationProps {
  gradients: GradientType[]
  animationDuration: number
  className?: string
}

const formatGradient = (g: GradientType) =>
  `radial-gradient(circle at ${g.centerX}% ${g.centerY}%, ${g.stops
    .map((s) => `${s.color} ${s.position}%`)
    .join(", ")})`

export const GradientAnimation: React.FC<GradientAnimationProps> = ({
  gradients,
  animationDuration,
  className = "",
}) => {
  const controls = useAnimation()
  const frames = useMemo(() => gradients.map(formatGradient), [gradients])

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      if (media.matches || frames.length < 2 || animationDuration <= 0) {
        controls.stop()
        if (frames[0]) {
          controls.set({ background: frames[0] })
        }
        return
      }
      controls.start({
        background: frames,
        transition: {
          duration: animationDuration,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "linear",
        },
      })
    }

    sync()
    media.addEventListener("change", sync)
    return () => {
      media.removeEventListener("change", sync)
      controls.stop()
    }
  }, [controls, frames, animationDuration])

  return (
    <motion.div
      className={`absolute inset-0 h-full w-full ${className}`}
      style={frames[0] ? { background: frames[0] } : undefined}
      animate={controls}
    />
  )
}

export default React.memo(GradientAnimation)
