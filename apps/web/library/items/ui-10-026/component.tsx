"use client"

import * as React from "react"
import { AnimatePresence, motion, MotionConfig, MotionProps } from "motion/react"

import { cn } from "@/lib/utils"
import { usePreviewReducedMotion } from "./use-preview-reduced-motion"

interface ShiftCardProps
  extends Omit<MotionProps, "onAnimationStart" | "onAnimationComplete"> {
  className?: string
  topContent?: React.ReactNode
  middleContent?: React.ReactNode
  topAnimateContent?: React.ReactNode
  bottomContent?: React.ReactNode
  open?: boolean
}

const ShiftCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children, ...props }, ref) => (
  <div ref={ref} {...props}>
    {children}
  </div>
))
ShiftCardHeader.displayName = "ShiftCardHeader"

interface ShiftCardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  isHovered: boolean
  reducedMotion: boolean
}
const ShiftCardContent = React.forwardRef<
  HTMLDivElement,
  ShiftCardContentProps
>(({ isHovered, reducedMotion, children, ...divProps }, ref) => {
  // Explicitly define motion props to avoid passing incompatible HTML attributes
  const motionProps: MotionProps = {
    initial: { opacity: 0, height: 0 },
    animate: isHovered
      ? { opacity: 1, height: "auto" }
      : { opacity: 1, height: "2rem" },
    transition: { duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : 0.1, ease: "circIn" },
  }

  return (
    <motion.div
      key="shift-card-content"
      ref={ref}
      {...motionProps}
      className={divProps.className}
    >
      {children}
    </motion.div>
  )
})
ShiftCardContent.displayName = "ShiftCardContent"

const ShiftCard = React.forwardRef<HTMLDivElement, ShiftCardProps>(
  (
    {
      className,
      topContent,
      topAnimateContent,
      middleContent,
      bottomContent,
      open: openProp = false,
      ...props
    },
    ref
  ) => {
    const [isHovered, setHovered] = React.useState(false)
    const [isFocused, setFocused] = React.useState(false)
    const { containerRef, reduced } = usePreviewReducedMotion<HTMLDivElement>()
    const isOpen = openProp || isHovered || isFocused

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        containerRef(node)
        if (typeof ref === "function") ref(node)
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
      },
      [containerRef, ref]
    )

    const handleMouseEnter = () => setHovered(true)
    const handleMouseLeave = () => setHovered(false)
    const handleFocus = () => setFocused(true)
    const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
    }
    const handleTapStart = () => setHovered(true)
    const handleTapCancel = () => setHovered(false)
    const handleTap = () => setHovered(false)

    return (
      <MotionConfig reducedMotion={reduced ? "user" : "never"}>
        <motion.div
          ref={setRefs}
          role="group"
          tabIndex={0}
          className={cn(
            "min-h-0 w-full max-w-full",
            "group relative flex flex-col items-center justify-between overflow-hidden rounded-xl p-3 text-sm",
            "bg-card hover:cursor-pointer",
            "shadow-[0px_1px_1px_0px_rgba(0,0,0,0.05),0px_1px_1px_0px_rgba(255,252,240,0.5)_inset,0px_0px_0px_1px_hsla(0,0%,100%,0.1)_inset,0px_0px_1px_0px_rgba(28,27,26,0.5)]",
            "dark:shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset,0_0_0_1px_rgba(255,255,255,0.03)_inset,0_0_0_1px_rgba(0,0,0,0.1),0_2px_2px_0_rgba(0,0,0,0.1),0_4px_4px_0_rgba(0,0,0,0.1),0_8px_8px_0_rgba(0,0,0,0.1)]",
            className
          )}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          whileHover={{ scale: reduced ? 1 : 1.02 }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onClick={handleTapStart}
          onTapCancel={handleTapCancel}
          onTap={handleTap}
          {...props}
        >
          <ShiftCardHeader className="text-primary-foreground relative flex min-h-8 w-full flex-col">
            <div className="w-full">
              {topContent}

              <AnimatePresence>
                {isOpen ? <>{topAnimateContent}</> : null}
              </AnimatePresence>
            </div>
          </ShiftCardHeader>

          <div className="pb-8">
            <AnimatePresence>
              {!isOpen ? <>{middleContent}</> : null}
            </AnimatePresence>
          </div>

          <ShiftCardContent
            isHovered={isOpen}
            reducedMotion={reduced}
            className="absolute right-0 bottom-0 left-0 flex flex-col gap-4 overflow-hidden rounded-xl"
          >
            <motion.div className="flex w-full flex-col gap-1">
              {bottomContent}
            </motion.div>
          </ShiftCardContent>
        </motion.div>
      </MotionConfig>
    )
  }
)

ShiftCard.displayName = "ShiftCard"

export { ShiftCard, ShiftCardHeader, ShiftCardContent }
export default ShiftCard
