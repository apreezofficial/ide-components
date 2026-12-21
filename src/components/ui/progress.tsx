import {
  Progress as ProgressPrimitive,
  ProgressIndicator as ProgressIndicatorPrimitive,
  ProgressLabel as ProgressLabelPrimitive,
  ProgressTrack as ProgressTrackPrimitive,
  ProgressValue as ProgressValuePrimitive,
} from "@ui-sdk/react/progress"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type WithClass<T extends React.ElementType> = Omit<ComponentProps<T>, "className"> & { className?: string }

function Progress({ className, children, ...props }: WithClass<typeof ProgressPrimitive>) {
  return (
    <ProgressPrimitive className={cn("flex flex-wrap gap-3", className)} {...(props as ComponentProps<typeof ProgressPrimitive>)}>
      {children as React.ReactNode}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive>
  )
}

function ProgressTrack({ className, ...props }: WithClass<typeof ProgressTrackPrimitive>) {
  return (
    <ProgressTrackPrimitive
      className={cn("relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted", className)}
      {...(props as ComponentProps<typeof ProgressTrackPrimitive>)}
    />
  )
}

function ProgressIndicator({ className, ...props }: WithClass<typeof ProgressIndicatorPrimitive>) {
  return (
    <ProgressIndicatorPrimitive
      className={cn("h-full bg-primary transition-all data-indeterminate:w-1/3 data-indeterminate:animate-pulse", className)}
      {...(props as ComponentProps<typeof ProgressIndicatorPrimitive>)}
    />
  )
}

function ProgressLabel({ className, ...props }: WithClass<typeof ProgressLabelPrimitive>) {
  return <ProgressLabelPrimitive className={cn("text-sm font-medium", className)} {...(props as ComponentProps<typeof ProgressLabelPrimitive>)} />
}

function ProgressValue({ className, ...props }: WithClass<typeof ProgressValuePrimitive>) {
  return (
    <ProgressValuePrimitive
      className={cn("ml-auto text-sm text-muted-foreground tabular-nums", className)}
      {...(props as ComponentProps<typeof ProgressValuePrimitive>)}
    />
  )
}

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue }
