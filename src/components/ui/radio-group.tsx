import { Radio, RadioGroup as RadioGroupPrimitive, RadioIndicator } from "@ui-sdk/react/radio"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type GroupProps = Omit<ComponentProps<typeof RadioGroupPrimitive>, "className"> & { className?: string }

function RadioGroup({ className, ...props }: GroupProps) {
  return <RadioGroupPrimitive className={cn("grid w-full gap-2", className)} {...(props as ComponentProps<typeof RadioGroupPrimitive>)} />
}

type ItemProps = Omit<ComponentProps<typeof Radio>, "className"> & { className?: string }

function RadioGroupItem({ className, ...props }: ItemProps) {
  return (
    <Radio
      className={cn(
        "peer relative flex aspect-square size-4 shrink-0 items-center justify-center rounded-full border border-input outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 dark:bg-input/30 data-checked:border-primary data-checked:bg-primary",
        className
      )}
      {...(props as ComponentProps<typeof Radio>)}
    >
      <RadioIndicator className="block size-2 rounded-full bg-primary-foreground" />
    </Radio>
  )
}

export { RadioGroup, RadioGroupItem }
