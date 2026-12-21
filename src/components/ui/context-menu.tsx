"use client"

import * as React from "react"
import { MenuContextTrigger } from "@ui-sdk/react/menu"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** Right-click or long-press menus use the same ui-sdk Menu, opened from a context trigger. */
const ContextMenu = DropdownMenu

function ContextMenuTrigger({ className, ...props }: Omit<React.ComponentProps<typeof MenuContextTrigger>, "className"> & { className?: string }) {
  return <MenuContextTrigger className={cn(className)} {...(props as React.ComponentProps<typeof MenuContextTrigger>)} />
}

function ContextMenuContent({ className, ...props }: React.ComponentProps<typeof DropdownMenuContent>) {
  return <DropdownMenuContent side="right" align="start" sideOffset={2} className={cn("min-w-36", className as string)} {...props} />
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuCheckboxItem as ContextMenuCheckboxItem,
  DropdownMenuRadioItem as ContextMenuRadioItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuSeparator as ContextMenuSeparator,
  DropdownMenuShortcut as ContextMenuShortcut,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuPortal as ContextMenuPortal,
  DropdownMenuSub as ContextMenuSub,
  DropdownMenuSubContent as ContextMenuSubContent,
  DropdownMenuSubTrigger as ContextMenuSubTrigger,
  DropdownMenuRadioGroup as ContextMenuRadioGroup,
}
