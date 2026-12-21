"use client"

import * as React from "react"
import {
  Combobox,
  ComboboxContent as ComboboxContentPrimitive,
  ComboboxEmpty as ComboboxEmptyPrimitive,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput as ComboboxInputPrimitive,
  ComboboxItem as ComboboxItemPrimitive,
  ComboboxItemIndicator,
  ComboboxList as ComboboxListPrimitive,
  ComboboxSeparator as ComboboxSeparatorPrimitive,
  ComboboxTrigger,
  ComboboxChip as ComboboxChipPrimitive,
  ComboboxChips as ComboboxChipsPrimitive,
  ComboboxChipRemove,
} from "@ui-sdk/react/combobox"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type WithClass<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & { className?: string }
type P<T extends React.ElementType> = React.ComponentProps<T>

function ComboboxInput({ className, ...props }: WithClass<typeof ComboboxInputPrimitive>) {
  return (
    <div className="relative w-full">
      <ComboboxInputPrimitive
        className={cn(
          "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent py-1 pr-8 pl-2.5 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 dark:bg-input/30",
          className
        )}
        {...(props as P<typeof ComboboxInputPrimitive>)}
      />
      <ComboboxTrigger aria-label="Show options" className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground">
        <ChevronDownIcon className="size-4" />
      </ComboboxTrigger>
    </div>
  )
}

function ComboboxContent({ className, side = "bottom", sideOffset = 6, align = "start", ...props }: WithClass<typeof ComboboxContentPrimitive>) {
  return (
    <ComboboxContentPrimitive
      side={side}
      sideOffset={sideOffset}
      align={align}
      className={cn(
        "z-50 m-0 max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden rounded-lg border-0 bg-popover text-popover-foreground shadow-pop ring-1 ring-foreground/10 transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
        className
      )}
      {...(props as P<typeof ComboboxContentPrimitive>)}
    />
  )
}

function ComboboxList({ className, ...props }: WithClass<typeof ComboboxListPrimitive>) {
  return <ComboboxListPrimitive className={cn("max-h-72 overflow-y-auto p-1 empty:hidden", className)} {...(props as P<typeof ComboboxListPrimitive>)} />
}

function ComboboxItem({ className, children, ...props }: WithClass<typeof ComboboxItemPrimitive>) {
  return (
    <ComboboxItemPrimitive
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        className
      )}
      {...(props as P<typeof ComboboxItemPrimitive>)}
    >
      {children as React.ReactNode}
      <ComboboxItemIndicator className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <CheckIcon className="size-4" />
      </ComboboxItemIndicator>
    </ComboboxItemPrimitive>
  )
}

function ComboboxEmpty({ className, ...props }: WithClass<typeof ComboboxEmptyPrimitive>) {
  return <ComboboxEmptyPrimitive className={cn("px-2 py-3 text-center text-sm text-muted-foreground empty:hidden", className)} {...(props as P<typeof ComboboxEmptyPrimitive>)} />
}

function ComboboxLabel({ className, ...props }: WithClass<typeof ComboboxGroupLabel>) {
  return <ComboboxGroupLabel className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)} {...(props as P<typeof ComboboxGroupLabel>)} />
}

function ComboboxSeparator({ className, ...props }: WithClass<typeof ComboboxSeparatorPrimitive>) {
  return <ComboboxSeparatorPrimitive className={cn("-mx-1 my-1 h-px bg-border", className)} {...(props as P<typeof ComboboxSeparatorPrimitive>)} />
}

function ComboboxChips({ className, ...props }: WithClass<typeof ComboboxChipsPrimitive>) {
  return (
    <ComboboxChipsPrimitive
      className={cn("flex min-h-8 flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent px-1.5 py-1 text-sm focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30", className)}
      {...(props as P<typeof ComboboxChipsPrimitive>)}
    />
  )
}

function ComboboxChip({ className, children, ...props }: WithClass<typeof ComboboxChipPrimitive>) {
  return (
    <ComboboxChipPrimitive className={cn("flex h-5 items-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium", className)} {...(props as P<typeof ComboboxChipPrimitive>)}>
      {children as React.ReactNode}
      <ComboboxChipRemove aria-label="Remove" className="opacity-60 hover:opacity-100">
        <XIcon className="size-3" />
      </ComboboxChipRemove>
    </ComboboxChipPrimitive>
  )
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxTrigger,
}
