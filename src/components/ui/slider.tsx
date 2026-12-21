import { Slider as SliderPrimitive, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type Props = Omit<ComponentProps<typeof SliderPrimitive>, "className" | "value" | "defaultValue" | "onValueChange"> & {
  className?: string
  value?: number | readonly number[]
  defaultValue?: number | readonly number[]
  onValueChange?: (value: number | readonly number[]) => void
  "aria-label"?: string
  /** One accessible name per thumb for a range. */
  thumbLabels?: string[]
}

/** A one-element array is a single thumb in ui-sdk; longer arrays are ranges. */
const norm = (v: number | readonly number[] | undefined) =>
  Array.isArray(v) ? (v.length === 1 ? v[0] : [...v]) : v

function Slider({ className, value, defaultValue, onValueChange, thumbLabels, "aria-label": ariaLabel, min = 0, max = 100, ...props }: Props) {
  const current = norm(value) ?? norm(defaultValue) ?? min
  const count = Array.isArray(current) ? current.length : 1
  const Root = SliderPrimitive as unknown as React.ComponentType<Record<string, unknown>>
  return (
    <Root
      className={cn("w-full", className)}
      value={norm(value)}
      defaultValue={value === undefined ? norm(defaultValue) : undefined}
      min={min}
      max={max}
      onValueChange={(v: number | readonly number[]) => onValueChange?.(v)}
      {...props}
    >
      <SliderControl className="relative flex h-5 w-full touch-none items-center select-none data-disabled:opacity-50">
        <SliderTrack className="relative h-1 w-full grow rounded-full bg-muted">
          <SliderIndicator className="h-full rounded-full bg-primary" />
          {Array.from({ length: count }, (_, i) => (
            <SliderThumb
              key={i}
              index={i}
              aria-label={thumbLabels?.[i] ?? ariaLabel}
              className="block size-3.5 rounded-full border border-ring bg-white shadow-sm ring-ring/50 transition-shadow select-none after:absolute after:-inset-2 hover:ring-3 has-focus-visible:ring-3 data-dragging:ring-3"
            />
          ))}
        </SliderTrack>
      </SliderControl>
    </Root>
  )
}

export { Slider }
