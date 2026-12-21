"use client"

import {
  ScrollArea as ScrollAreaPrimitive,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

type RootProps = Omit<ComponentProps<typeof ScrollAreaPrimitive>, "className" | "children"> & {
  className?: string
  children?: ReactNode
}

function ScrollArea({ className, children, ...props }: RootProps) {
  return (
    <ScrollAreaPrimitive className={cn("relative overflow-hidden", className)} {...(props as ComponentProps<typeof ScrollAreaPrimitive>)}>
      <ScrollAreaViewport className="size-full rounded-[inherit] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
        {children}
      </ScrollAreaViewport>
      <ScrollBar />
      <ScrollBar orientation="horizontal" />
    </ScrollAreaPrimitive>
  )
}

function ScrollBar({ className, orientation = "vertical", ...props }: Omit<ComponentProps<typeof ScrollAreaScrollbar>, "className"> & { className?: string }) {
  return (
    <ScrollAreaScrollbar
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-opacity select-none data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2.5",
        className
      )}
      {...(props as ComponentProps<typeof ScrollAreaScrollbar>)}
    >
      <ScrollAreaThumb className="relative flex-1 rounded-full bg-border" />
    </ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
