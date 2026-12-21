import { Toast, ToastClose, ToastDescription, ToastRegion, ToastTitle, ToastAction } from "@ui-sdk/react/toast"
import { XIcon } from "lucide-react"

/** Mount once near the root; call `toast()` from anywhere. */
const Toaster = () => (
  <ToastRegion className="fixed right-4 bottom-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 outline-none">
    {() => (
      <Toast className="relative grid gap-0.5 rounded-xl border-0 bg-popover p-3 pr-9 text-sm text-popover-foreground shadow-pop ring-1 ring-foreground/10 transition-[opacity,translate] duration-200 data-starting-style:translate-y-2 data-starting-style:opacity-0 data-ending-style:translate-y-2 data-ending-style:opacity-0">
        <ToastTitle className="font-medium" />
        <ToastDescription className="text-muted-foreground" />
        <ToastAction className="mt-2 w-fit rounded-md border border-input px-2 py-1 text-xs font-medium hover:bg-muted" />
        <ToastClose aria-label="Dismiss" className="absolute top-2 right-2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
          <XIcon className="size-3.5" />
        </ToastClose>
      </Toast>
    )}
  </ToastRegion>
)

export { Toaster }
