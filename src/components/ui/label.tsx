import { Label as LabelPrimitive } from "@ui-sdk/react/label"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type Props = Omit<ComponentProps<typeof LabelPrimitive>, "className"> & { className?: string }

function Label({ className, ...props }: Props) {
  return (
    <LabelPrimitive
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-50",
        className
      )}
      {...(props as ComponentProps<typeof LabelPrimitive>)}
    />
  )
}

export { Label }
