import {
  Tooltip,
  TooltipArrow,
  TooltipContent as TooltipContentPrimitive,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

/** ui-sdk tooltips share their delay without a provider; kept so existing call sites don't change. */
function TooltipProvider({ children }: { children?: ReactNode; delay?: number }) {
  return <>{children}</>
}

type ContentProps = Omit<ComponentProps<typeof TooltipContentPrimitive>, "className"> & { className?: string }

function TooltipContent({ className, side = "top", sideOffset = 6, align = "center", children, ...props }: ContentProps) {
  return (
    <TooltipContentPrimitive
      side={side}
      sideOffset={sideOffset}
      align={align}
      className={cn(
        "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
        className
      )}
      {...(props as ComponentProps<typeof TooltipContentPrimitive>)}
    >
      {children as ReactNode}
      <TooltipArrow className="size-2 rotate-45 bg-foreground data-[side=top]:-bottom-1 data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1" />
    </TooltipContentPrimitive>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
