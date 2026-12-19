import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export interface SplitPaneProps {
  /** "horizontal" puts the panes side by side; "vertical" stacks them. */
  direction?: "horizontal" | "vertical";
  /** Initial size, in px, of the first pane. Double-click the divider to go back to it. */
  initialSize?: number;
  /** Smallest allowed size, in px, for either pane. */
  minSize?: number;
  /** Px moved per arrow-key press on the divider. Default 16. */
  keyboardStep?: number;
  children: [ReactNode, ReactNode];
}

/**
 * Two panes separated by a divider. Drag the divider, use the arrow keys
 * when it has focus, or double-click it to restore the starting size.
 * The parent must give it a size.
 */
export function SplitPane({
  direction = "horizontal",
  initialSize = 240,
  minSize = 80,
  keyboardStep = 16,
  children,
}: SplitPaneProps) {
  const [size, setSize] = useState(initialSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const horizontal = direction === "horizontal";

  const clamp = (value: number) => {
    const box = containerRef.current?.getBoundingClientRect();
    const total = box ? (horizontal ? box.width : box.height) : Infinity;
    return Math.min(Math.max(value, minSize), total - minSize);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    const pointer = horizontal ? e.clientX - box.left : e.clientY - box.top;
    setSize(clamp(pointer));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const grow = horizontal ? "ArrowRight" : "ArrowDown";
    const shrink = horizontal ? "ArrowLeft" : "ArrowUp";
    if (e.key === grow) {
      e.preventDefault();
      setSize((s) => clamp(s + keyboardStep));
    } else if (e.key === shrink) {
      e.preventDefault();
      setSize((s) => clamp(s - keyboardStep));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSize(clamp(initialSize));
    }
  };

  return (
    <div ref={containerRef} className={`flex h-full w-full min-h-0 min-w-0 ${direction === "vertical" ? "flex-col" : "flex-row"}`}>
      <div
        className="min-h-0 min-w-0 shrink-0 overflow-hidden"
        style={horizontal ? { width: size } : { height: size }}
      >
        {children[0]}
      </div>
      <div
        className={`relative shrink-0 touch-none bg-border hover:bg-primary before:absolute ${direction === "vertical" ? "h-px cursor-row-resize before:inset-x-0 before:-inset-y-[3px]" : "w-px cursor-col-resize before:inset-y-0 before:-inset-x-[3px]"}`}
        role="separator"
        tabIndex={0}
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(size)}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={onPointerMove}
        onDoubleClick={() => setSize(clamp(initialSize))}
        onKeyDown={onKeyDown}
      />
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{children[1]}</div>
    </div>
  );
}
