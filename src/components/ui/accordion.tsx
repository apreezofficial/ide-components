import * as React from "react"
import { Accordion as AccordionPrimitive, AccordionHeader, AccordionItem as AccordionItemPrimitive, AccordionPanel, AccordionTrigger as AccordionTriggerPrimitive } from "@ui-sdk/react/accordion"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type WithClass<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & { className?: string }

function Accordion({ className, ...props }: WithClass<typeof AccordionPrimitive>) {
  return <AccordionPrimitive className={cn("flex w-full flex-col", className)} {...(props as React.ComponentProps<typeof AccordionPrimitive>)} />
}

function AccordionItem({ className, ...props }: WithClass<typeof AccordionItemPrimitive>) {
  return <AccordionItemPrimitive className={cn("not-last:border-b", className)} {...(props as React.ComponentProps<typeof AccordionItemPrimitive>)} />
}

function AccordionTrigger({ className, children, ...props }: WithClass<typeof AccordionTriggerPrimitive>) {
  return (
    <AccordionHeader className="flex">
      <AccordionTriggerPrimitive
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between gap-2 rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50",
          className
        )}
        {...(props as React.ComponentProps<typeof AccordionTriggerPrimitive>)}
      >
        {children as React.ReactNode}
        <ChevronDownIcon className="pointer-events-none size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-open/accordion-trigger:rotate-180" />
      </AccordionTriggerPrimitive>
    </AccordionHeader>
  )
}

function AccordionContent({ className, children, ...props }: WithClass<typeof AccordionPanel>) {
  return (
    <AccordionPanel
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0"
      {...(props as React.ComponentProps<typeof AccordionPanel>)}
    >
      <div className={cn("pt-0 pb-2.5 [&_p:not(:last-child)]:mb-4", className)}>{children as React.ReactNode}</div>
    </AccordionPanel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
