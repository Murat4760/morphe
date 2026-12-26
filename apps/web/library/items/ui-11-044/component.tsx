"use client"

import { useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  type HTMLMotionProps,
} from "motion/react"

import { cn } from "@/lib/utils"

type DemoPoint = { x: number; y: number } | null

type PointerProps = HTMLMotionProps<"div"> & {
  animateEntrance?: boolean
  demoPoint?: DemoPoint
}

/**
 * A custom pointer component that displays an animated cursor.
 * Add this as a child to any component to enable a custom pointer when hovering.
 * You can pass custom children to render as the pointer.
 *
 * @component
 * @param {PointerProps} props - The component props
 */
export function Pointer({
  className,
  style,
  children,
  animateEntrance = true,
  demoPoint = null,
  ...props
}: PointerProps): React.ReactNode {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [isActive, setIsActive] = useState<boolean>(false)
  const [finePointer, setFinePointer] = useState<boolean>(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const query = window.matchMedia("(pointer: fine)")
    const update = () => setFinePointer(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (!demoPoint) return
    x.set(demoPoint.x)
    y.set(demoPoint.y)
  }, [demoPoint, x, y])

  useEffect(() => {
    const parentElement =
      typeof window !== "undefined"
        ? (containerRef.current?.parentElement ?? null)
        : null

    if (!parentElement || !finePointer) return undefined

    const previousCursor = parentElement.style.cursor
    const previousPosition = parentElement.style.position
    if (window.getComputedStyle(parentElement).position === "static") {
      parentElement.style.position = "relative"
    }
    parentElement.style.cursor = "none"

    const setFromPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return
      const rect = parentElement.getBoundingClientRect()
      x.set(e.clientX - rect.left)
      y.set(e.clientY - rect.top)
      setIsActive(true)
    }

    const handlePointerLeave = () => {
      setIsActive(false)
    }

    parentElement.addEventListener("pointermove", setFromPointer)
    parentElement.addEventListener("pointerenter", setFromPointer)
    parentElement.addEventListener("pointerleave", handlePointerLeave)

    return () => {
      parentElement.style.cursor = previousCursor
      parentElement.style.position = previousPosition
      parentElement.removeEventListener("pointermove", setFromPointer)
      parentElement.removeEventListener("pointerenter", setFromPointer)
      parentElement.removeEventListener("pointerleave", handlePointerLeave)
    }
  }, [finePointer, x, y])

  const active = isActive || Boolean(demoPoint)

  return (
    <>
      <div ref={containerRef} />
      <AnimatePresence>
        {active && (
          <motion.div
            className="pointer-events-none absolute z-40 transform-[translate(-50%,-50%)]"
            style={{
              top: demoPoint ? demoPoint.y : y,
              left: demoPoint ? demoPoint.x : x,
              ...style,
            }}
            initial={
              animateEntrance
                ? {
                    scale: 0,
                    opacity: 0,
                  }
                : false
            }
            animate={{
              scale: 1,
              opacity: 1,
            }}
            exit={{
              scale: 0,
              opacity: 0,
            }}
            {...props}
          >
            {children || (
              <svg
                stroke="currentColor"
                fill="currentColor"
                strokeWidth="1"
                viewBox="0 0 16 16"
                height="24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
                className={cn(
                  "rotate-[-70deg] stroke-white text-black",
                  className
                )}
              >
                <path d="M14.082 2.182a.5.5 0 0 1 .103.557L8.528 15.467a.5.5 0 0 1-.917-.007L5.57 10.694.803 8.652a.5.5 0 0 1-.006-.916l12.728-5.657a.5.5 0 0 1 .556.103z" />
              </svg>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
