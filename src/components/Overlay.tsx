import { useEffect, useId, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface OverlayCommonProps {
  open: boolean;
  /** Called on Escape, the close button, or a click outside the dialog. */
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/**
 * Shared behavior for modals and drawers: focus moves inside on open, Tab
 * stays inside while open, Escape closes, and focus returns to the element
 * that was focused before.
 */
function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = ref.current;
    // An element marked data-autofocus wins; otherwise the first focusable one (the close button).
    const first =
      panel?.querySelector<HTMLElement>("[data-autofocus]") ??
      panel?.querySelector<HTMLElement>(FOCUSABLE) ??
      panel;
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && panel) {
        const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (items.length === 0) return;
        const firstItem = items[0];
        const lastItem = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === firstItem || active === panel)) {
          e.preventDefault();
          lastItem.focus();
        } else if (!e.shiftKey && active === lastItem) {
          e.preventDefault();
          firstItem.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open]);

  return ref;
}

export interface ModalProps extends OverlayCommonProps {
  /** Width in px. Default 440. */
  width?: number;
}

/** A centered dialog over a dimmed page. */
export function Modal({ open, onClose, title, children, width = 440 }: ModalProps) {
  const ref = useDialog(open, onClose);
  const titleId = useId();
  if (!open) return null;

  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="modal"
        style={{ width }}
        tabIndex={-1}
      >
        <header className="overlay__header">
          <h2 id={titleId} className="overlay__title">{title}</h2>
          <button type="button" className="overlay__close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="overlay__body">{children}</div>
      </div>
    </div>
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
  const ref = useDialog(open, onClose);
  const titleId = useId();
  if (!open) return null;

  return (
    <div
      className={`overlay overlay--drawer overlay--${side}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`drawer drawer--${side}`}
        style={{ width }}
        tabIndex={-1}
        onKeyDown={(e: ReactKeyboardEvent) => e.stopPropagation()}
      >
        <header className="overlay__header">
          <h2 id={titleId} className="overlay__title">{title}</h2>
          <button type="button" className="overlay__close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="overlay__body">{children}</div>
      </aside>
    </div>
  );
}
