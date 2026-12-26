"use client"

import * as React from "react"
import { FlutedGlass as FlutedGlassShader } from "@paper-design/shaders-react"
import type { FlutedGlassProps } from "@paper-design/shaders-react"

import { cn } from "@/lib/utils"

const MemoizedFlutedGlass = React.memo(FlutedGlassShader)

const defaultFlutedGlassProps = {
  width: "100%",
  height: "100%",
  image: "/library/samples/06.webp",
  colorBack: "#00000000",
  colorShadow: "#000000",
  colorHighlight: "#ffffff",
  size: 0.5,
  shadows: 0.25,
  highlights: 0.1,
  shape: "lines",
  angle: 0,
  distortionShape: "prism",
  distortion: 0.5,
  shift: 0,
  stretch: 0,
  blur: 0,
  edges: 0.25,
  margin: 0,
  grainMixer: 0,
  grainOverlay: 0,
  fit: "cover",
} as const satisfies FlutedGlassProps

export { defaultFlutedGlassProps }

export type { FlutedGlassProps } from "@paper-design/shaders-react"

type ShaderHost = HTMLElement & {
  paperShaderMount?: { program?: WebGLProgram | null }
}

export const FlutedGlass: React.FC<FlutedGlassProps> = ({
  className,
  ...props
}) => {
  const hostRef = React.useRef<ShaderHost | null>(null)
  const [glError, setGlError] = React.useState<Error | null>(null)

  React.useEffect(() => {
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const host = hostRef.current
      if (!host || host.paperShaderMount || !(event.reason instanceof Error)) return
      if (event.reason.message === "Paper Shaders: WebGL is not supported in this browser") {
        event.preventDefault()
        setGlError(new Error("Paper Shaders could not create a WebGL 2 rendering context"))
      } else if (event.reason instanceof TypeError && host.querySelector("canvas")) {
        event.preventDefault()
        setGlError(new Error("Paper Shaders could not compile or link the fluted glass shader"))
      }
    }

    window.addEventListener("unhandledrejection", onUnhandledRejection)
    return () => window.removeEventListener("unhandledrejection", onUnhandledRejection)
  }, [])

  React.useEffect(() => {
    let alive = true
    let raf = 0
    let frames = 0
    const check = () => {
      if (!alive) return
      const mount = hostRef.current?.paperShaderMount
      if (mount) {
        if (!mount.program) setGlError(new Error("Paper Shaders could not compile or link the fluted glass shader"))
        return
      }
      frames += 1
      if (frames > 180) {
        setGlError(new Error("Paper Shaders could not create a WebGL 2 rendering context"))
        return
      }
      raf = requestAnimationFrame(check)
    }
    raf = requestAnimationFrame(check)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [])

  if (glError) throw glError

  return (
    <MemoizedFlutedGlass
      ref={(element) => {
        hostRef.current = element as ShaderHost | null
      }}
      className={cn(className)}
      {...defaultFlutedGlassProps}
      {...props}
    />
  )
}

FlutedGlass.displayName = "FlutedGlass"
