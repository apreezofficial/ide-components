import { useRef, useState, type PointerEvent, type ReactNode } from "react";

export interface SplitPaneProps {
  /** "horizontal" puts the panes side by side; "vertical" stacks them. */
  direction?: "horizontal" | "vertical";
  /** Initial size, in px, of the first pane. */
  initialSize?: number;
  /** Smallest allowed size, in px, for either pane. */
  minSize?: number;
  children: [ReactNode, ReactNode];
}

/** Two panes separated by a draggable handle. The parent must give it a size. */
export function SplitPane({
  direction = "horizontal",
  initialSize = 240,
  minSize = 80,
  children,
}: SplitPaneProps) {
  const [size, setSize] = useState(initialSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const horizontal = direction === "horizontal";

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    const total = horizontal ? box.width : box.height;
    const pointer = horizontal ? e.clientX - box.left : e.clientY - box.top;
    setSize(Math.min(Math.max(pointer, minSize), total - minSize));
  };

  return (
    <div ref={containerRef} className={`split split--${direction}`}>
      <div
        className="split__pane"
        style={horizontal ? { width: size } : { height: size }}
      >
        {children[0]}
      </div>
      <div
        className="split__handle"
        role="separator"
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={onPointerMove}
      />
      <div className="split__pane split__pane--rest">{children[1]}</div>
    </div>
  );
}
