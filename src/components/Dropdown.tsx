import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface MenuItem {
  id: string;
  label: string;
  /** Shown on the right, for example a shortcut. */
  hint?: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** Marks the item as destructive. */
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

/** A button that opens a menu. Keyboard navigation, Escape and outside clicks come from ui-sdk. */
export function Dropdown({ label, items, align = "left", ariaLabel, chevron = true, className }: DropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={ariaLabel}
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 self-start", className)}
      >
        {label}
        {chevron && <ChevronDown className="size-3.5" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align === "right" ? "end" : "start"} className="min-w-52">
        {items.map((item) => {
          if (item.separator) return <DropdownMenuSeparator key={item.id} />;
          const content = (
            <>
              {item.icon && !item.checked && <span className="text-muted-foreground">{item.icon}</span>}
              <span className="flex-1">{item.label}</span>
              {item.hint && <DropdownMenuShortcut>{item.hint}</DropdownMenuShortcut>}
            </>
          );
          if (item.checked !== undefined) {
            return (
              <DropdownMenuCheckboxItem
                key={item.id}
                value={item.id}
                checked={item.checked}
                disabled={item.disabled}
                onCheckedChange={() => item.run?.()}
              >
                {content}
              </DropdownMenuCheckboxItem>
            );
          }
          return (
            <DropdownMenuItem
              key={item.id}
              value={item.id}
              disabled={item.disabled}
              variant={item.danger ? "destructive" : "default"}
              onClick={() => item.run?.()}
            >
              {content}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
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
    <div role="menubar" aria-label="Application menu" className={cn("flex items-center gap-0.5 border-b bg-card px-1.5 py-0.5", className)}>
      {menus.map((menu) => (
        <Dropdown key={menu.id} label={menu.label} items={menu.items} chevron={false} />
      ))}
    </div>
  );
}
