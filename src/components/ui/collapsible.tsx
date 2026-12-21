import * as React from "react"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { cn } from "@/lib/utils"

function CollapsibleContent({ className, ...props }: Omit<React.ComponentProps<typeof CollapsiblePanel>, "className"> & { className?: string }) {
  return (
    <CollapsiblePanel
      className={cn("h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0", className)}
      {...(props as React.ComponentProps<typeof CollapsiblePanel>)}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
