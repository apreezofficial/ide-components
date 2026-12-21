import * as React from "react"
import {
  Select,
  SelectContent as SelectContentPrimitive,
  SelectGroup,
  SelectGroupLabel,
  SelectItem as SelectItemPrimitive,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectSeparator as SelectSeparatorPrimitive,
  SelectTrigger as SelectTriggerPrimitive,
  SelectValue as SelectValuePrimitive,
} from "@ui-sdk/react/select"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type WithClass<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & { className?: string }

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: WithClass<typeof SelectTriggerPrimitive> & { size?: "sm" | "default" }) {
  return (
    <SelectTriggerPrimitive
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] dark:bg-input/30 dark:hover:bg-input/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...(props as React.ComponentProps<typeof SelectTriggerPrimitive>)}
    >
      {children as React.ReactNode}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </SelectTriggerPrimitive>
  )
}

function SelectValue({ className, ...props }: WithClass<typeof SelectValuePrimitive>) {
  return <SelectValuePrimitive className={cn("flex flex-1 truncate text-left", className)} {...(props as React.ComponentProps<typeof SelectValuePrimitive>)} />
}

function SelectContent({ className, side = "bottom", sideOffset = 6, align = "start", ...props }: WithClass<typeof SelectContentPrimitive>) {
  return (
    <SelectContentPrimitive
      side={side}
      sideOffset={sideOffset}
      align={align}
      className={cn(
        "z-50 m-0 max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg border-0 bg-popover p-1 text-popover-foreground shadow-pop ring-1 ring-foreground/10 transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
        className
      )}
      {...(props as React.ComponentProps<typeof SelectContentPrimitive>)}
    />
  )
}

function SelectItem({ className, children, ...props }: WithClass<typeof SelectItemPrimitive>) {
  return (
    <SelectItemPrimitive
      className={cn(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...(props as React.ComponentProps<typeof SelectItemPrimitive>)}
    >
      <SelectItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">{children as React.ReactNode}</SelectItemText>
      <SelectItemIndicator className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <CheckIcon className="size-4" />
      </SelectItemIndicator>
    </SelectItemPrimitive>
  )
}

function SelectSeparator({ className, ...props }: WithClass<typeof SelectSeparatorPrimitive>) {
  return <SelectSeparatorPrimitive className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)} {...(props as React.ComponentProps<typeof SelectSeparatorPrimitive>)} />
}

function SelectScrollUpButton() {
  return null
}
function SelectScrollDownButton() {
  return null
}

const SelectLabelStyled = ({ className, ...props }: WithClass<typeof SelectGroupLabel>) => (
  <SelectGroupLabel className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)} {...(props as React.ComponentProps<typeof SelectGroupLabel>)} />
)

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabelStyled as SelectGroupLabel,
  SelectLabelStyled as SelectLabel,
  SelectLabel as SelectFieldLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
