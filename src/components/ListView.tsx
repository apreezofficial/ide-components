import * as React from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { cn } from "@/lib/utils";

export interface ListItem {
  id: string;
  label: string;
  /** Second line of text, such as a path or a status. */
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface ListViewProps {
  items: ListItem[];
  selectedId?: string | null;
  onSelect?: (item: ListItem) => void;
  label: string;
  /** Row height in px. Default 36 (32 when the list has no descriptions). */
  rowHeight?: number;
  /** Render with virtualization. Use it for thousands of rows. Default true. */
  virtual?: boolean;
  /** Height of the scroll area in px. Default 320. */
  height?: number;
  emptyMessage?: string;
  className?: string;
}

/**
 * A selectable list. It draws only the rows on screen, so it stays fast with
 * very large lists. Arrow keys move the selection and Enter picks a row.
 */
export function ListView({
  items,
  selectedId,
  onSelect,
  label,
  rowHeight,
  virtual = true,
  height = 320,
  emptyMessage = "Nothing to show",
  className,
}: ListViewProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const size = rowHeight ?? (items.some((i) => i.description) ? 44 : 32);
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => size,
    overscan: 8,
    enabled: virtual,
  });

  const select = (index: number) => {
    const item = items[index];
    if (item && !item.disabled) onSelect?.(item);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const current = items.findIndex((i) => i.id === selectedId);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const delta = e.key === "ArrowDown" ? 1 : -1;
      let next = current < 0 ? (delta > 0 ? 0 : items.length - 1) : current + delta;
      next = Math.max(0, Math.min(items.length - 1, next));
      const item = items[next];
      if (item) {
        if (!item.disabled) onSelect?.(item);
        virtualizer.scrollToIndex(next);
      }
    } else if (e.key === "Enter" && current >= 0) {
      select(current);
    }
  };

  const rowFor = (item: ListItem, index: number, style?: React.CSSProperties) => {
    const selected = item.id === selectedId;
    return (
      <div
        key={item.id}
        role="option"
        aria-selected={selected}
        aria-disabled={item.disabled || undefined}
        onClick={() => select(index)}
        style={style}
        className={cn(
          "flex items-center gap-2 rounded-md px-2 text-sm",
          item.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-accent",
          selected && "bg-primary/20",
        )}
      >
        {item.icon && <span className="flex shrink-0 items-center">{item.icon}</span>}
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate">{item.label}</span>
          {item.description && <span className="truncate text-xs text-muted-foreground">{item.description}</span>}
        </span>
      </div>
    );
  };

  return (
    <div
      ref={scrollRef}
      role="listbox"
      aria-label={label}
      aria-activedescendant={undefined}
      tabIndex={0}
      onKeyDown={onKeyDown}
      style={{ height }}
      className={cn("overflow-auto rounded-lg border bg-card p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
    >
      {items.length === 0 ? (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{emptyMessage}</div>
      ) : virtual ? (
        <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
          {virtualizer.getVirtualItems().map((v) =>
            rowFor(items[v.index]!, v.index, {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: v.size,
              transform: `translateY(${v.start}px)`,
              display: "flex",
            }),
          )}
        </div>
      ) : (
        items.map((item, i) => rowFor(item, i, { height: size }))
      )}
    </div>
  );
}
