import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { IconChevron } from "./Icons";

export interface MenuItem {
  id: string;
  label: string;
  /** Shown on the right, for example a shortcut. */
  hint?: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** Marks the item as destructive (red text). */
  danger?: boolean;
  /** A thin divider line. Ignores every other field. */
  separator?: boolean;
  /** Shows a check mark when the item is the current choice. */
  checked?: boolean;
  run?: () => void;
}

export interface DropdownProps {
  /** Text or icon on the trigger button. */
  label: ReactNode;
  items: MenuItem[];
  /** Which edge the menu lines up with. Default "left". */
  align?: "left" | "right";
  /** Accessible name for the trigger when the label is only an icon. */
  ariaLabel?: string;
  /** Shows a chevron after the label. Default true. */
  chevron?: boolean;
  className?: string;
}

/**
 * A button that opens a menu. Arrow keys move, Enter or Space runs the item,
 * Escape or a click outside closes it. Focus returns to the trigger.
 */
export function Dropdown({ label, items, align = "left", ariaLabel, chevron = true, className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const selectable = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !item.separator && !item.disabled)
    .map(({ index }) => index);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const close = (focusTrigger: boolean) => {
    setOpen(false);
    setActive(-1);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled || item.separator) return;
    close(true);
    item.run?.();
  };

  const move = (dir: 1 | -1) => {
    if (selectable.length === 0) return;
    const pos = selectable.indexOf(active);
    const next = pos === -1 ? (dir === 1 ? 0 : selectable.length - 1) : (pos + dir + selectable.length) % selectable.length;
    setActive(selectable[next]);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        // Let the trigger's own click open it for Enter and Space.
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          setOpen(true);
          setActive(-1);
        }
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Enter" || e.key === " ") {
      if (active !== -1) {
        e.preventDefault();
        choose(active);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  return (
    <div ref={rootRef} className={`dropdown${className ? ` ${className}` : ""}`} onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className="dropdown__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? close(false) : setOpen(true))}
      >
        {label}
        {chevron && <IconChevron size={14} />}
      </button>
      {open && (
        <ul id={menuId} role="menu" className={`dropdown__menu dropdown__menu--${align}`}>
          {items.map((item, index) =>
            item.separator ? (
              <li key={item.id} role="separator" className="dropdown__sep" />
            ) : (
              <li key={item.id} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={item.checked ?? undefined}
                  aria-disabled={item.disabled || undefined}
                  className={[
                    "dropdown__item",
                    index === active && "dropdown__item--active",
                    item.danger && "dropdown__item--danger",
                    item.disabled && "dropdown__item--disabled",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onMouseEnter={() => !item.disabled && setActive(index)}
                  onClick={() => choose(index)}
                >
                  <span className="dropdown__icon">{item.checked ? "✓" : item.icon}</span>
                  <span className="dropdown__label">{item.label}</span>
                  {item.hint && <span className="dropdown__hint">{item.hint}</span>}
                </button>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}

export interface MenuBarMenu {
  id: string;
  label: string;
  items: MenuItem[];
}

/** A row of dropdown menus, like File / Edit / View at the top of an IDE. */
export function MenuBar({ menus, className }: { menus: MenuBarMenu[]; className?: string }) {
  return (
    <div className={`menubar${className ? ` ${className}` : ""}`} role="menubar" aria-label="Application menu">
      {menus.map((menu) => (
        <Dropdown key={menu.id} label={menu.label} items={menu.items} chevron={false} className="menubar__menu" />
      ))}
    </div>
  );
}
