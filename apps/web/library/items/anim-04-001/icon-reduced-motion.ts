'use client'

import * as React from 'react'

/**
 * Morphe adaptation of motion's reduced-motion check. On the public library
 * page an explicit Play mounts the demo inside `[data-preview-item]`; there
 * the user's choice to play this one preview wins over the media query. In
 * the standalone frame (and in ordinary use) reduced motion wins.
 */
export function useIconReducedMotion(ref: React.RefObject<Element | null>) {
  const [reduce, setReduce] = React.useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true,
  )

  React.useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      const inPreview = ref.current?.closest('[data-preview-item]') !== null
      setReduce(media.matches && !inPreview)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [ref])

  return reduce
}
