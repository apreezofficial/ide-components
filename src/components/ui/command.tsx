"use client"

import * as React from "react"
import {
  Command,
  CommandEmpty as CommandEmptyPrimitive,
  CommandGroup as CommandGroupPrimitive,
  CommandGroupLabel,
  CommandInput as CommandInputPrimitive,
  CommandItem as CommandItemPrimitive,
  CommandList as CommandListPrimitive,
  CommandSeparator as CommandSeparatorPrimitive,
  CommandShortcut as CommandShortcutPrimitive,
} from "@ui-sdk/react/command"
import { SearchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type WithClass<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & { className?: string }
type P<T extends React.ElementType> = React.ComponentProps<T>

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  children?: React.ReactNode
}) {
  return (
    <Dialog {...(props as React.ComponentProps<typeof Dialog>)}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent className={cn("top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0 sm:max-w-lg", className)} showCloseButton={false}>
        <Command className="flex w-full flex-col">{children}</Command>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({ className, ...props }: WithClass<typeof CommandInputPrimitive>) {
  return (
    <div className="flex items-center gap-2 border-b px-3">
      <SearchIcon className="size-4 shrink-0 opacity-50" />
      <CommandInputPrimitive
        className={cn("flex h-10 w-full bg-transparent py-3 text-sm outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", className)}
        {...(props as P<typeof CommandInputPrimitive>)}
      />
    </div>
  )
}

function CommandList({ className, ...props }: WithClass<typeof CommandListPrimitive>) {
  return <CommandListPrimitive className={cn("max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto p-1", className)} {...(props as P<typeof CommandListPrimitive>)} />
}

function CommandEmpty({ className, ...props }: WithClass<typeof CommandEmptyPrimitive>) {
  return <CommandEmptyPrimitive className={cn("py-6 text-center text-sm text-muted-foreground empty:hidden", className)} {...(props as P<typeof CommandEmptyPrimitive>)} />
}

function CommandGroup({ className, heading, children, ...props }: WithClass<typeof CommandGroupPrimitive> & { heading?: React.ReactNode }) {
  return (
    <CommandGroupPrimitive className={cn("overflow-hidden p-1 text-foreground", className)} {...(props as P<typeof CommandGroupPrimitive>)}>
      {heading && <CommandGroupLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{heading}</CommandGroupLabel>}
      {children as React.ReactNode}
    </CommandGroupPrimitive>
  )
}

function CommandSeparator({ className, ...props }: WithClass<typeof CommandSeparatorPrimitive>) {
  return <CommandSeparatorPrimitive className={cn("-mx-1 h-px bg-border", className)} {...(props as P<typeof CommandSeparatorPrimitive>)} />
}

function CommandItem({ className, ...props }: WithClass<typeof CommandItemPrimitive>) {
  return (
    <CommandItemPrimitive
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...(props as P<typeof CommandItemPrimitive>)}
    />
  )
}

function CommandShortcut({ className, ...props }: WithClass<typeof CommandShortcutPrimitive>) {
  return <CommandShortcutPrimitive className={cn("ml-auto text-xs tracking-widest text-muted-foreground", className)} {...(props as P<typeof CommandShortcutPrimitive>)} />
}

export { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator }
