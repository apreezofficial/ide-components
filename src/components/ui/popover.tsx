"use client"

import * as React from "react"
import {
  Popover,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger,
} from "@ui-sdk/react/popover"
import { cn } from "@/lib/utils"

type WithClass<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & { className?: string }

function PopoverContent({ className, align = "center", side = "bottom", sideOffset = 6, ...props }: WithClass<typeof PopoverContentPrimitive>) {
  return (
    <PopoverContentPrimitive
      align={align}
      side={side}
      sideOffset={sideOffset}
      className={cn(
        "z-50 m-0 flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg border-0 bg-popover p-2.5 text-sm text-popover-foreground shadow-pop ring-1 ring-foreground/10 outline-hidden transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
        className
      )}
      {...(props as React.ComponentProps<typeof PopoverContentPrimitive>)}
    />
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="popover-header" className={cn("flex flex-col gap-0.5 text-sm", className)} {...props} />
}

function PopoverTitle({ className, ...props }: WithClass<typeof PopoverTitlePrimitive>) {
  return <PopoverTitlePrimitive className={cn("font-medium", className)} {...(props as React.ComponentProps<typeof PopoverTitlePrimitive>)} />
}

function PopoverDescription({ className, ...props }: WithClass<typeof PopoverDescriptionPrimitive>) {
  return <PopoverDescriptionPrimitive className={cn("text-muted-foreground", className)} {...(props as React.ComponentProps<typeof PopoverDescriptionPrimitive>)} />
}

export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger }
