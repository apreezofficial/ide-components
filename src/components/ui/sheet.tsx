import * as React from "react"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type WithClass<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & { className?: string }

type SheetSide = "top" | "right" | "bottom" | "left"

const SheetSideContext = React.createContext<SheetSide>("right")

function Sheet({ side = "right", ...props }: React.ComponentProps<typeof Drawer> & { side?: SheetSide }) {
  return (
    <SheetSideContext.Provider value={side}>
      <Drawer side={side} {...(props as React.ComponentProps<typeof Drawer>)} />
    </SheetSideContext.Provider>
  )
}

const SheetTrigger = DrawerTrigger
const SheetClose = DrawerClose

function SheetContent({
  className,
  children,
  side,
  showCloseButton = true,
  ...props
}: WithClass<typeof DrawerContent> & { side?: SheetSide; showCloseButton?: boolean }) {
  const ctx = React.useContext(SheetSideContext)
  const edge = side ?? ctx
  return (
    <>
      <DrawerBackdrop className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs" />
      <DrawerContent
        data-edge={edge}
        className={cn(
          "z-50 flex flex-col gap-4 border-0 bg-popover bg-clip-padding p-0 text-sm text-popover-foreground shadow-pop outline-none data-[edge=bottom]:border-t data-[edge=left]:h-full data-[edge=left]:w-3/4 data-[edge=left]:border-r data-[edge=left]:sm:max-w-sm data-[edge=right]:h-full data-[edge=right]:w-3/4 data-[edge=right]:border-l data-[edge=right]:sm:max-w-sm data-[edge=top]:border-b",
          className
        )}
        {...(props as React.ComponentProps<typeof DrawerContent>)}
      >
        {children as React.ReactNode}
        {showCloseButton && (
          <DrawerClose render={<Button variant="ghost" className="absolute top-3 right-3" size="icon-sm" />}>
            <XIcon />
            <span className="sr-only">Close</span>
          </DrawerClose>
        )}
      </DrawerContent>
    </>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-0.5 p-4", className)} {...props} />
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col gap-2 p-4", className)} {...props} />
}

function SheetTitle({ className, ...props }: WithClass<typeof DrawerTitle>) {
  return <DrawerTitle className={cn("font-heading text-base font-medium text-foreground", className)} {...(props as React.ComponentProps<typeof DrawerTitle>)} />
}

function SheetDescription({ className, ...props }: WithClass<typeof DrawerDescription>) {
  return <DrawerDescription className={cn("text-sm text-muted-foreground", className)} {...(props as React.ComponentProps<typeof DrawerDescription>)} />
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription }
