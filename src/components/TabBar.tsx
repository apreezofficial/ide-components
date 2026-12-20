import { useState, type DragEvent, type KeyboardEvent, type MouseEvent } from "react";

export interface EditorTab {
  id: string;
  title: string;
  /** Shows a dot when the file has unsaved changes. */
  dirty?: boolean;
  /**
   * A preview tab is shown in italics. It is replaced when another file is
   * previewed, and it turns into a normal tab when pinned.
   */
  preview?: boolean;
}

/** What a tab carries while it is being dragged. */
export interface TabDragPayload {
  tabId: string;
  /** Id of the group the tab came from, or null for a standalone bar. */
  fromGroup: string | null;
}

/** MIME type used for tab drag-and-drop, so other drags are ignored. */
export const TAB_DRAG_TYPE = "application/x-ide-tab";

export interface TabBarProps {
  tabs: EditorTab[];
  activeId: string | null;
  onSelect: (id: string) => void;
  /** Optional. Shows a close button on each tab and enables middle-click close. */
  onClose?: (id: string) => void;
  /** Optional. Called on double-click to keep a preview tab open. */
  onPin?: (id: string) => void;
  /**
   * Called when a tab is dropped on this bar. `toIndex` is the position it
   * should take in `tabs`. Enables drag-to-reorder and drag between groups.
   */
  onMoveTab?: (payload: TabDragPayload, toIndex: number) => void;
  /** Id of the group this bar belongs to. Used in drag payloads. */
  groupId?: string | null;
}

/** Index a drop at clientX should go to: before the first tab whose middle is past it. */
function dropIndexFromX(bar: HTMLElement, clientX: number): number {
  const tabEls = Array.from(bar.querySelectorAll<HTMLElement>("[data-tab-id]"));
  for (let i = 0; i < tabEls.length; i++) {
    const rect = tabEls[i].getBoundingClientRect();
    if (clientX < rect.left + rect.width / 2) return i;
  }
  return tabEls.length;
}

/** A row of open-file tabs. Tabs can be reordered, closed, previewed and pinned. */
export function TabBar({
  tabs,
  activeId,
  onSelect,
  onClose,
  onPin,
  onMoveTab,
  groupId = null,
}: TabBarProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const acceptsDrop = (e: DragEvent) =>
    Boolean(onMoveTab) && e.dataTransfer.types.includes(TAB_DRAG_TYPE);

  const handleDragStart = (e: DragEvent, id: string) => {
    const payload: TabDragPayload = { tabId: id, fromGroup: groupId };
    e.dataTransfer.setData(TAB_DRAG_TYPE, JSON.stringify(payload));
    e.dataTransfer.effectAllowed = "move";
    setDraggingId(id);
  };

  const reset = () => {
    setDraggingId(null);
    setDropIndex(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!acceptsDrop(e)) return;
    e.preventDefault();
    e.stopPropagation(); // Keep the group's edge-drop logic out of tab reordering.
    e.dataTransfer.dropEffect = "move";
    setDropIndex(dropIndexFromX(e.currentTarget, e.clientX));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!acceptsDrop(e)) return;
    e.preventDefault();
    e.stopPropagation();
    const raw = e.dataTransfer.getData(TAB_DRAG_TYPE);
    const index = dropIndex ?? dropIndexFromX(e.currentTarget, e.clientX);
    reset();
    try {
      const payload = JSON.parse(raw) as TabDragPayload;
      onMoveTab?.(payload, index);
    } catch {
      // Not a tab payload. Ignore it.
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>, index: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = tabs[index + (e.key === "ArrowRight" ? 1 : -1)];
      if (next) onSelect(next.id);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(tabs[index].id);
    } else if (e.key === "Delete" && onClose) {
      e.preventDefault();
      onClose(tabs[index].id);
    }
  };

  const handleAuxClick = (e: MouseEvent, id: string) => {
    // Middle mouse button closes the tab.
    if (e.button === 1 && onClose) {
      e.preventDefault();
      onClose(id);
    }
  };

  return (
    <div
      className="flex shrink-0 items-end gap-0.5 overflow-x-auto border-b bg-card/70 px-1.5 pt-1.5 [scrollbar-width:none]"
      role="tablist"
      onDragOver={handleDragOver}
      onDragLeave={(e) => {
        // relatedTarget is null in some browsers during a drag, so check the pointer position.
        const r = e.currentTarget.getBoundingClientRect();
        const outside =
          e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        if (outside) setDropIndex(null);
      }}
      onDrop={handleDrop}
    >
      {tabs.map((tab, i) => {
        const active = tab.id === activeId;
        const classes = [
          "group relative flex h-9 cursor-grab select-none items-center gap-2 whitespace-nowrap rounded-t-lg border border-b-0 border-transparent px-3.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground active:cursor-grabbing",
          active && "z-10 -mb-px h-[calc(2.25rem+1px)] border-border bg-background text-foreground hover:bg-background",
          tab.preview && "italic",
          draggingId === tab.id && "opacity-45",
          dropIndex === i && draggingId !== tab.id && "before:absolute before:inset-y-1 before:left-0 before:z-10 before:w-[3px] before:rounded before:bg-primary before:shadow-[0_0_8px_var(--primary)] before:content-['']",
          dropIndex === tabs.length &&
            i === tabs.length - 1 &&
            "after:absolute after:inset-y-1 after:right-0 after:z-10 after:w-[3px] after:rounded after:bg-primary after:shadow-[0_0_8px_var(--primary)] after:content-['']",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div
            key={tab.id}
            data-tab-id={tab.id}
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            draggable
            className={classes}
            title={tab.preview ? `${tab.title} (preview: double-click to keep open)` : tab.title}
            onClick={() => onSelect(tab.id)}
            onDoubleClick={() => onPin?.(tab.id)}
            onAuxClick={(e) => handleAuxClick(e, tab.id)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onDragStart={(e) => handleDragStart(e, tab.id)}
            onDragEnd={reset}
          >
            {active && (
              <span aria-hidden className="absolute inset-x-2.5 top-0 h-0.5 rounded-b-full bg-gradient-to-r from-brand to-brand-2" />
            )}
            <span className="truncate">
              {tab.title}
              {tab.dirty ? <span className="align-middle text-[10px] text-primary" aria-label="unsaved"> ●</span> : null}
            </span>
            {onClose && (
              <button
                type="button"
                className="grid size-5 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-sm leading-none text-inherit opacity-50 transition-opacity hover:bg-accent hover:opacity-100 group-hover:opacity-100"
                draggable={false}
                aria-label={`Close ${tab.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onClose(tab.id);
                }}
              >
                ×
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
