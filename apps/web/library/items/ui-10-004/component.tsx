"use client"

import { memo, useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useAnimation,
  useMotionValue,
  useReducedMotion,
} from "motion/react"

export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect

type UseMediaQueryOptions = {
  defaultValue?: boolean
  initializeWithValue?: boolean
}

const IS_SERVER = typeof window === "undefined"

export function useMediaQuery(
  query: string,
  {
    defaultValue = false,
    initializeWithValue = true,
  }: UseMediaQueryOptions = {}
): boolean {
  const getMatches = (query: string): boolean => {
    if (IS_SERVER) {
      return defaultValue
    }
    return window.matchMedia(query).matches
  }

  const [matches, setMatches] = useState<boolean>(() => {
    if (initializeWithValue) {
      return getMatches(query)
    }
    return defaultValue
  })

  const handleChange = () => {
    setMatches(getMatches(query))
  }

  useIsomorphicLayoutEffect(() => {
    const matchMedia = window.matchMedia(query)
    handleChange()

    matchMedia.addEventListener("change", handleChange)

    return () => {
      matchMedia.removeEventListener("change", handleChange)
    }
  }, [query])

  return matches
}

type Photo = { src: string; alt: string; width: number; height: number }

const duration = 0.15
const transition = {
  duration,
  ease: [0.32, 0.72, 0, 1] as const,
  filter: "blur(4px)",
}
const transitionOverlay = { duration: 0.5, ease: [0.32, 0.72, 0, 1] as const }

const Carousel = memo(
  ({
    handleClick,
    controls,
    cards,
    isCarouselActive,
  }: {
    handleClick: (photo: Photo) => void
    controls: ReturnType<typeof useAnimation>
    cards: Photo[]
    isCarouselActive: boolean
  }) => {
    const reduced = useReducedMotion()
    const cylinderWidth = 252
    const faceCount = cards.length
    const faceWidth = cylinderWidth / faceCount
    const radius = cylinderWidth / (2 * Math.PI)
    const rotation = useMotionValue(0)
    const dragged = useRef(false)

    return (
      <div
        className="flex h-full items-center justify-center"
        inert={!isCarouselActive}
        style={{
          perspective: "170cqw",
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        <motion.div
          drag={isCarouselActive ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0}
          dragMomentum={false}
          onPointerDownCapture={() => { dragged.current = false }}
          onDragStart={() => {
            dragged.current = true
            controls.stop()
          }}
          className="relative flex size-full origin-center cursor-grab justify-center active:cursor-grabbing"
          style={{
            rotateY: rotation,
            transformStyle: "preserve-3d",
          }}
          onDrag={(_, info) =>
            isCarouselActive &&
            rotation.set(rotation.get() + info.delta.x * 0.35)
          }
          onDragEnd={(_, info) =>
            isCarouselActive && !reduced &&
            controls.start({
              rotateY: rotation.get() + info.velocity.x * 0.05,
              transition: {
                type: "spring" as const,
                stiffness: 100,
                damping: 30,
                mass: 0.1,
              },
            })
          }
          animate={controls}
        >
          {cards.map(({ src: imgUrl, alt, width, height }, i) => (
            <motion.button
              type="button"
              key={`key-${imgUrl}-${i}`}
              className="absolute flex h-full origin-center cursor-pointer items-center justify-center rounded-xl p-[1cqw] backface-hidden focus-visible:outline-none focus-visible:[&_img]:ring-4 focus-visible:[&_img]:ring-plate"
              style={{
                width: `${faceWidth}cqw`,
                transform: `rotateY(${
                  i * (360 / faceCount)
                }deg) translateZ(${radius}cqw)`,
              }}
              onFocus={(event) => {
                if (!event.currentTarget.matches(":focus-visible")) return
                controls.stop()
                rotation.set(-i * (360 / faceCount))
              }}
              onClick={(event) => {
                if (!dragged.current || event.detail === 0) handleClick(cards[i])
              }}
            >
              <motion.img
                src={imgUrl}
                alt={alt}
                width={width}
                height={height}
                layoutId={`img-${imgUrl}`}
                className="pointer-events-none aspect-square w-full rounded-xl object-cover"
                initial={reduced ? false : { filter: "blur(4px)" }}
                layout="position"
                animate={{ filter: "blur(0px)" }}
                transition={transition}
              />
            </motion.button>
          ))}
        </motion.div>
      </div>
    )
  }
)

function ThreeDPhotoCarousel({ cards }: { cards: Photo[] }) {
  const [activeImg, setActiveImg] = useState<Photo | null>(null)
  const [isCarouselActive, setIsCarouselActive] = useState(true)
  const controls = useAnimation()
  const opener = useRef<HTMLElement | null>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (isCarouselActive) {
      opener.current?.focus({ preventScroll: true })
      return
    }
    if (window.matchMedia("(pointer: fine)").matches) closeButton.current?.focus({ preventScroll: true })
  }, [isCarouselActive])

  const handleClick = (photo: Photo) => {
    opener.current = document.activeElement as HTMLElement
    setActiveImg(photo)
    setIsCarouselActive(false)
    controls.stop()
  }

  const handleClose = () => {
    setActiveImg(null)
    setIsCarouselActive(true)
  }

  return (
    <motion.div layout className="relative @container size-full overflow-clip">
      <AnimatePresence mode="sync">
        {activeImg && (
          <motion.button
            ref={closeButton}
            type="button"
            aria-label={`Close photo: ${activeImg.alt}`}
            onKeyDown={(e) => { if (e.key === "Escape") handleClose() }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            layoutId={`img-container-${activeImg.src}`}
            layout="position"
            onClick={handleClose}
            className="absolute inset-1 z-50 flex cursor-zoom-out items-center justify-center rounded-xl bg-primary/95 focus-visible:outline-plate"
            style={{ willChange: "opacity" }}
            transition={transitionOverlay}
          >
            <motion.img
              layoutId={`img-${activeImg.src}`}
              src={activeImg.src}
              alt={activeImg.alt}
              width={activeImg.width}
              height={activeImg.height}
              className="max-h-full max-w-full rounded-lg shadow-lg"
              initial={{ scale: reduced ? 1 : 0.5 }}
              animate={{ scale: 1 }} // Animate to full scale
              transition={{
                duration: reduced ? 0 : 0.5,
                ease: [0.25, 0.1, 0.25, 1] as const,
              }} // Clean ease-out curve
              style={{
                willChange: "transform",
              }}
            />
          </motion.button>
        )}
      </AnimatePresence>
      <div className="relative size-full overflow-hidden">
        <Carousel
          handleClick={handleClick}
          controls={controls}
          cards={cards}
          isCarouselActive={isCarouselActive}
        />
      </div>
    </motion.div>
  )
}

export default ThreeDPhotoCarousel
