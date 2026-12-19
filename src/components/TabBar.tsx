import type { MouseEvent } from "react";

export interface EditorTab {
  id: string;
  title: string;
  /** Shows a dot when the file has unsaved changes. */
  dirty?: boolean;
}

export interface TabBarProps {
  tabs: EditorTab[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onClose?: (id: string) => void;
}

/** A row of open-file tabs with an optional close button on each. */
export function TabBar({ tabs, activeId, onSelect, onClose }: TabBarProps) {
  const handleClose = (e: MouseEvent, id: string) => {
    e.stopPropagation();
    onClose?.(id);
  };

  return (
    <div className="tabbar" role="tablist">
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <div
            key={tab.id}
            role="tab"
            aria-selected={active}
            tabIndex={0}
            className={`tabbar__tab${active ? " tabbar__tab--active" : ""}`}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") onSelect(tab.id);
            }}
          >
            <span className="tabbar__title">
              {tab.title}
              {tab.dirty ? " •" : ""}
            </span>
            {onClose && (
              <button
                type="button"
                className="tabbar__close"
                aria-label={`Close ${tab.title}`}
                onClick={(e) => handleClose(e, tab.id)}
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
