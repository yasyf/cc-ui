"use client"

import type * as React from "react"
import { cn } from "cn"
import { Slider as SliderPrimitive } from "radix-ui"

type SliderThumbProps = React.ComponentProps<typeof SliderPrimitive.Thumb> & {
  [dataAttr: `data-${string}`]: string | undefined
}

interface SliderProps extends React.ComponentProps<typeof SliderPrimitive.Root> {
  trackClassName?: string
  rangeClassName?: string
  thumbClassName?: string
  thumbProps?: readonly SliderThumbProps[]
}

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  trackClassName,
  rangeClassName,
  thumbClassName,
  thumbProps,
  children,
  ...props
}: SliderProps) {
  const values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min, max]

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          "bg-muted relative grow rounded-full data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5",
          trackClassName
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={cn(
            "bg-primary absolute rounded-full data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
            rangeClassName
          )}
        />
        {children}
      </SliderPrimitive.Track>
      {Array.from({ length: values.length }, (_, index) => {
        const extraThumbProps = thumbProps?.[index]
        const {
          className: extraThumbClassName,
          children: extraThumbChildren,
          ...restThumbProps
        } = extraThumbProps ?? {}
        return (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            className={cn(
              "border-primary bg-background block size-4 shrink-0 rounded-full border shadow-sm outline-none transition-[color,box-shadow] hover:ring-4 hover:ring-ring/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:transition-none forced-colors:focus-visible:[outline:2px_solid_Highlight] forced-colors:focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
              thumbClassName,
              extraThumbClassName
            )}
            {...restThumbProps}
          >
            {extraThumbChildren}
          </SliderPrimitive.Thumb>
        )
      })}
    </SliderPrimitive.Root>
  )
}

export { Slider, type SliderProps, type SliderThumbProps }
