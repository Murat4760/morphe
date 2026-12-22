"use client";

import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

type TextareaWithCounterProps = React.ComponentProps<"textarea"> & {
  maxLength: number;
  announceWhenRemaining?: number;
  counterClassName?: string;
}

function TextareaWithCounter({
  maxLength,
  announceWhenRemaining = 10,
  counterClassName,
  className,
  onChange,
  value,
  defaultValue,
  ...props
}: TextareaWithCounterProps) {
  const [internalValue, setInternalValue] = React.useState(String(defaultValue ?? ""))
  const [announcement, setAnnouncement] = React.useState("")
  const announced = React.useRef({ near: false, full: false })
  const currentValue = value === undefined ? internalValue : String(value ?? "")
  const characterCount = currentValue.length
  const remaining = Math.max(0, maxLength - characterCount)

  React.useEffect(() => {
    const near = remaining <= announceWhenRemaining
    const full = characterCount >= maxLength
    if (full && !announced.current.full) {
      setAnnouncement("Character limit reached.")
      announced.current.full = true
      announced.current.near = true
    } else if (near && !announced.current.near) {
      setAnnouncement(`${remaining} characters remaining.`)
      announced.current.near = true
    }
    if (!near) announced.current.near = false
    if (!full) announced.current.full = false
  }, [announceWhenRemaining, characterCount, maxLength, remaining])

  return (
    <div data-slot="textarea-counter-wrap">
      <Textarea
        className={className}
        maxLength={maxLength}
        onChange={(event) => {
          if (value === undefined) setInternalValue(event.target.value)
          onChange?.(event)
        }}
        value={currentValue}
        {...props}
      />
      <p
        className={cn("text-muted-foreground mt-1 text-right text-sm", counterClassName)}
        data-slot="textarea-counter"
      >
        {remaining} characters left
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

export { TextareaWithCounter }
