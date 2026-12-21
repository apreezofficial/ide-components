import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export interface OverlayCommonProps {
  open: boolean;
  /** Called on Escape, the close button, or a click outside the dialog. */
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export interface ModalProps extends OverlayCommonProps {
  /** Width in px. Default 440. */
  width?: number;
}

/** A centered dialog over a dimmed page. Focus is trapped while it is open. */
export function Modal({ open, onClose, title, children, width = 440 }: ModalProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[80vh] overflow-y-auto" style={{ width, maxWidth: "calc(100vw - 2rem)" }}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export interface DrawerProps extends OverlayCommonProps {
  /** Which edge the drawer slides in from. Default "right". */
  side?: "left" | "right";
  /** Width in px. Default 320. */
  width?: number;
}

/** A panel that slides in from the side of the window. */
export function Drawer({ open, onClose, title, children, side = "right", width = 320 }: DrawerProps) {
  return (
    <Sheet side={side} open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent style={{ width, maxWidth: "100vw" }}>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription className="sr-only">{title}</SheetDescription>
        </SheetHeader>
        <div className="overflow-y-auto px-4 pb-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
