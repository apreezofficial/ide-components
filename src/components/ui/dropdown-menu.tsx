"use client"

import * as React from "react"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { menuCheckItem, menuContent, menuItem, menuLabel, menuSeparator, menuShortcut } from "./menu-styles"

type WithClass<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & { className?: string }
type P<T extends React.ElementType> = React.ComponentProps<T>

const DropdownMenu = Menu
const DropdownMenuTrigger = MenuTrigger
const DropdownMenuGroup = MenuGroup
const DropdownMenuSub = MenuSub
const DropdownMenuRadioGroup = MenuRadioGroup
const DropdownMenuPortal = ({ children }: { children?: React.ReactNode }) => <>{children}</>

function DropdownMenuContent({
  className,
  align = "start",
  side = "bottom",
  sideOffset = 6,
  ...props
}: WithClass<typeof MenuContent>) {
  return <MenuContent align={align} side={side} sideOffset={sideOffset} className={cn(menuContent, className)} {...(props as P<typeof MenuContent>)} />
}

function DropdownMenuLabel({ className, ...props }: WithClass<typeof MenuGroupLabel>) {
  return <MenuGroupLabel className={cn(menuLabel, className)} {...(props as P<typeof MenuGroupLabel>)} />
}

function DropdownMenuItem({
  className,
  variant = "default",
  ...props
}: WithClass<typeof MenuItem> & { variant?: "default" | "destructive" }) {
  return <MenuItem data-variant={variant} className={cn(menuItem, className)} {...(props as P<typeof MenuItem>)} />
}

function DropdownMenuCheckboxItem({ className, children, ...props }: WithClass<typeof MenuCheckboxItem>) {
  return (
    <MenuCheckboxItem className={cn(menuCheckItem, className)} {...(props as P<typeof MenuCheckboxItem>)}>
      {children as React.ReactNode}
      <MenuItemIndicator className="pointer-events-none absolute right-2 flex items-center justify-center">
        <CheckIcon />
      </MenuItemIndicator>
    </MenuCheckboxItem>
  )
}

function DropdownMenuRadioItem({ className, children, ...props }: WithClass<typeof MenuRadioItem>) {
  return (
    <MenuRadioItem className={cn(menuCheckItem, className)} {...(props as P<typeof MenuRadioItem>)}>
      {children as React.ReactNode}
      <MenuItemIndicator className="pointer-events-none absolute right-2 flex items-center justify-center">
        <CheckIcon />
      </MenuItemIndicator>
    </MenuRadioItem>
  )
}

function DropdownMenuSeparator({ className, ...props }: WithClass<typeof MenuSeparator>) {
  return <MenuSeparator className={cn(menuSeparator, className)} {...(props as P<typeof MenuSeparator>)} />
}

function DropdownMenuShortcut({ className, ...props }: WithClass<typeof MenuShortcut>) {
  return <MenuShortcut className={cn(menuShortcut, className)} {...(props as P<typeof MenuShortcut>)} />
}

function DropdownMenuSubTrigger({ className, children, ...props }: WithClass<typeof MenuSubTrigger>) {
  return (
    <MenuSubTrigger className={cn(menuItem, "data-open:bg-accent", className)} {...(props as P<typeof MenuSubTrigger>)}>
      {children as React.ReactNode}
      <ChevronRightIcon className="ml-auto" />
    </MenuSubTrigger>
  )
}

function DropdownMenuSubContent({ className, ...props }: WithClass<typeof MenuSubContent>) {
  return <MenuSubContent className={cn(menuContent, "min-w-24", className)} {...(props as P<typeof MenuSubContent>)} />
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
