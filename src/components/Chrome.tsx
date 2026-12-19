import * as React from "react";
import { Bell, Check, FolderOpen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Drawer } from "@/components/Overlay";
import { Dropdown, type MenuItem } from "@/components/Dropdown";
import { EmptyState } from "@/components/StateViews";
import { IconButton } from "@/components/primitives";
import { cn } from "@/lib/utils";

/* ----- TabOverflow: tabs that do not fit, listed in a menu ----- */

export interface OverflowTab {
  id: string;
  title: string;
  dirty?: boolean;
}

export interface TabOverflowProps {
  /** Tabs that are currently scrolled out of view. */
  hidden: OverflowTab[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

/** A button that lists tabs hidden from the tab bar, with a count. Renders nothing when there are none. */
export function TabOverflow({ hidden, activeId, onSelect }: TabOverflowProps) {
  if (hidden.length === 0) return null;
  const items: MenuItem[] = hidden.map((t) => ({
    id: t.id,
    label: t.dirty ? `${t.title} •` : t.title,
    checked: t.id === activeId,
    run: () => onSelect(t.id),
  }));
  return (
    <Dropdown
      label={String(hidden.length)}
      ariaLabel={`${hidden.length} more tabs`}
      items={items}
      align="right"
      chevron={false}
      className="h-6 px-1.5 text-xs"
    />
  );
}

/* ----- WelcomeScreen: what to see before a workspace is open ----- */

export interface WelcomeAction {
  id: string;
  label: string;
  hint?: string;
  onRun: () => void;
}

export interface RecentWorkspace {
  id: string;
  name: string;
  path: string;
}

export interface WelcomeScreenProps {
  appName: string;
  actions: WelcomeAction[];
  recent?: RecentWorkspace[];
  onOpenRecent?: (workspace: RecentWorkspace) => void;
  className?: string;
}

/** Shown in the editor area when no file or workspace is open. */
export function WelcomeScreen({ appName, actions, recent = [], onOpenRecent, className }: WelcomeScreenProps) {
  return (
    <div className={cn("flex h-full flex-col items-center justify-center gap-8 p-8", className)}>
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight">{appName}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Start by opening a project or a file.</p>
      </div>
      <div className="grid w-full max-w-3xl gap-8 sm:grid-cols-2">
        <ul className="flex flex-col gap-1" aria-label="Start">
          <li className="mb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Start</li>
          {actions.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={a.onRun}
                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
              >
                <span>{a.label}</span>
                {a.hint && <span className="text-xs text-muted-foreground">{a.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-1" aria-label="Recent">
          <li className="mb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Recent</li>
          {recent.length === 0 && <li className="px-2 text-sm text-muted-foreground">No recent projects</li>}
          {recent.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                onClick={() => onOpenRecent?.(w)}
                className="flex w-full flex-col rounded-md px-2 py-1.5 text-left hover:bg-accent"
              >
                <span className="text-sm">{w.name}</span>
                <span className="truncate text-xs text-muted-foreground">{w.path}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ----- WorkspaceSwitcher: change between projects ----- */

export interface Workspace {
  id: string;
  name: string;
  path?: string;
}

export interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  activeId: string | null;
  onSwitch: (workspace: Workspace) => void;
  onNew?: () => void;
  className?: string;
}

/** A dropdown that shows the current project and lists the others. */
export function WorkspaceSwitcher({ workspaces, activeId, onSwitch, onNew, className }: WorkspaceSwitcherProps) {
  const active = workspaces.find((w) => w.id === activeId);
  const items: MenuItem[] = [
    ...workspaces.map((w) => ({
      id: w.id,
      label: w.name,
      hint: w.path,
      icon: <FolderOpen className="size-3.5" />,
      checked: w.id === activeId,
      run: () => onSwitch(w),
    })),
    ...(onNew ? [{ id: "new", label: "New workspace…", separator: false, run: onNew } as MenuItem] : []),
  ];
  return (
    <Dropdown
      label={active?.name ?? "No workspace"}
      ariaLabel="Switch workspace"
      items={items}
      align="right"
      className={cn("h-6 text-xs", className)}
    />
  );
}

/* ----- NotificationCenter: a list of messages you can clear ----- */

export interface Notification {
  id: string;
  title: string;
  message?: string;
  level: "info" | "warning" | "error";
  time: string;
}

export interface NotificationCenterProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LEVEL_TONE = {
  info: "secondary",
  warning: "outline",
  error: "destructive",
} as const;

/** A side drawer that lists notifications, with dismiss and clear all. */
export function NotificationCenter({ notifications, onDismiss, onClearAll, open, onOpenChange }: NotificationCenterProps) {
  return (
    <Drawer open={open} onClose={() => onOpenChange(false)} title="Notifications" side="right" width={360}>
      <div className="flex items-center justify-between pb-3">
        <span className="text-xs text-muted-foreground">{notifications.length} notification{notifications.length === 1 ? "" : "s"}</span>
        <Button variant="ghost" size="sm" onClick={onClearAll} disabled={!notifications.length}>
          <Trash2 className="size-3.5" /> Clear all
        </Button>
      </div>
      {notifications.length === 0 ? (
        <EmptyState title="You're all caught up" description="New messages from the editor and tools appear here." icon={<Bell className="size-8" />} />
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Notifications">
          {notifications.map((n) => (
            <li key={n.id} className="rounded-lg border bg-card p-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">{n.title}</span>
                    <Badge variant={LEVEL_TONE[n.level]}>{n.level}</Badge>
                  </div>
                  {n.message && <p className="mt-1 text-xs text-muted-foreground">{n.message}</p>}
                  <span className="mt-1 block text-[11px] text-muted-foreground">{n.time}</span>
                </div>
                <IconButton label={`Dismiss ${n.title}`} icon={<Check className="size-3.5" />} size="icon-xs" onClick={() => onDismiss(n.id)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}

/** Bell button with an unread count, to open the NotificationCenter. */
export function NotificationBell({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <div className="relative">
      <IconButton label="Notifications" icon={<Bell className="size-4" />} size="icon-sm" onClick={onClick} />
      {count > 0 && (
        <span className="pointer-events-none absolute top-0 right-0 min-w-3.5 rounded-full bg-primary px-0.5 text-center text-[9px] leading-3.5 text-primary-foreground">
          {count}
        </span>
      )}
    </div>
  );
}

