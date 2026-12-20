import * as React from "react";
import { GripHorizontal, Minus, PanelBottom, PanelLeft, PanelRight, X } from "lucide-react";
import { IconButton } from "@/components/primitives";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useContainerWidth } from "@/components/useContainerWidth";

/* ----- Workbench: the frame that places every other region ----- */

const SIDEBAR_MIN = 160;
const SIDEBAR_MAX = 520;
const PANEL_MIN = 96;
const KEY_STEP = 16;
/** Workbench width in px under which the sidebars stop sharing the row with the editor. */
const COMPACT_BELOW = 640;
/** Workbench width in px under which the secondary sidebar is dropped. */
const SECONDARY_BELOW = 900;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

interface ResizeHandleProps {
  orientation: "vertical" | "horizontal";
  /** For a region on the right: dragging or the left arrow makes it grow. */
  invert?: boolean;
  label: string;
  onDrag: (delta: number) => void;
  onKeyStep: (delta: number) => void;
  onReset: () => void;
}

/**
 * A thin divider you drag to resize a region. It moves with the mouse and with
 * arrow keys, and double-click restores the starting size.
 */
function ResizeHandle({ orientation, invert = false, label, onDrag, onKeyStep, onReset }: ResizeHandleProps) {
  const start = React.useRef<number | null>(null);
  const vertical = orientation === "vertical";
  const sign = invert ? -1 : 1;
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
      tabIndex={0}
      data-testid="resize-handle"
      className={cn(
        "shrink-0 touch-none select-none bg-transparent outline-none transition-colors hover:bg-primary/40 focus-visible:bg-primary/60",
        vertical ? "w-1 cursor-col-resize" : "h-1 cursor-row-resize",
      )}
      onPointerDown={(e) => {
        start.current = vertical ? e.clientX : e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        const pos = vertical ? e.clientX : e.clientY;
        const delta = pos - start.current;
        start.current = pos;
        onDrag(sign * delta);
      }}
      onPointerUp={(e) => {
        start.current = null;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onDoubleClick={onReset}
      onKeyDown={(e) => {
        const grow = vertical ? (invert ? "ArrowLeft" : "ArrowRight") : "ArrowUp";
        const shrink = vertical ? (invert ? "ArrowRight" : "ArrowLeft") : "ArrowDown";
        if (e.key === grow) {
          e.preventDefault();
          onKeyStep(KEY_STEP);
        } else if (e.key === shrink) {
          e.preventDefault();
          onKeyStep(-KEY_STEP);
        }
      }}
    />
  );
}

export interface WorkbenchProps {
  /** Title bar, usually a TitleBar. */
  titleBar?: React.ReactNode;
  /** Activity bar on the far left, usually an ActivityBar. */
  activityBar?: React.ReactNode;
  /** Primary sidebar, shown beside the editor when present. */
  sidebar?: React.ReactNode;
  /** Secondary sidebar on the right, such as an assistant. */
  secondarySidebar?: React.ReactNode;
  /** Bottom panel, such as a terminal or output. */
  panel?: React.ReactNode;
  /** Status bar at the bottom edge. */
  statusBar?: React.ReactNode;
  /** The main editor area. */
  children: React.ReactNode;
  /** Initial width of the primary sidebar in px, 160 to 520. Drag the divider to resize. Default 240. */
  sidebarWidth?: number;
  /** Initial height of the bottom panel in px. Drag the divider to resize. Default 220. */
  panelHeight?: number;
  className?: string;
}

/**
 * Lays out the IDE: title bar on top, status bar at the bottom, and between
 * them an activity bar, sidebars, the editor, and a resizable bottom panel.
 * Any region left out is not drawn.
 */
export function Workbench({
  titleBar,
  activityBar,
  sidebar,
  secondarySidebar,
  panel,
  statusBar,
  children,
  sidebarWidth = 240,
  panelHeight = 220,
  className,
}: WorkbenchProps) {
  const [rootRef, width] = useContainerWidth<HTMLDivElement>();
  // In a narrow space the sidebar floats over the editor and the secondary sidebar is dropped.
  const compact = width > 0 && width < COMPACT_BELOW;
  const hideSecondary = width > 0 && width < SECONDARY_BELOW;
  const [sideW, setSideW] = React.useState(() => clamp(sidebarWidth, SIDEBAR_MIN, SIDEBAR_MAX));
  const [panelH, setPanelH] = React.useState(() => Math.max(PANEL_MIN, panelHeight));
  const [secondaryW, setSecondaryW] = React.useState(() => clamp(320, SIDEBAR_MIN, SIDEBAR_MAX));
  const panelMax = () => Math.max(PANEL_MIN, Math.round(window.innerHeight * 0.8));

  const main = (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
      {panel && (
        <ResizeHandle
          orientation="horizontal"
          label="Resize panel"
          onDrag={(d) => setPanelH((h) => clamp(h - d, PANEL_MIN, panelMax()))}
          onKeyStep={(d) => setPanelH((h) => clamp(h + d, PANEL_MIN, panelMax()))}
          onReset={() => setPanelH(Math.max(PANEL_MIN, panelHeight))}
        />
      )}
      {panel && <div className="flex min-h-0" style={{ height: panelH }}>{panel}</div>}
    </div>
  );
  const withSidebar = sidebar && compact ? (
    <div className="relative flex min-h-0 flex-1">
      {main}
      <aside className="absolute inset-y-0 left-0 z-20 flex w-[min(85%,320px)] flex-col border-r bg-card shadow-pop">
        {sidebar}
      </aside>
    </div>
  ) : sidebar ? (
    <div className="flex min-h-0 flex-1">
      <aside className="flex min-h-0 shrink-0 flex-col border-r bg-card" style={{ width: sideW }}>
        {sidebar}
      </aside>
      <ResizeHandle
        orientation="vertical"
        label="Resize sidebar"
        onDrag={(d) => setSideW((w) => clamp(w + d, SIDEBAR_MIN, SIDEBAR_MAX))}
        onKeyStep={(d) => setSideW((w) => clamp(w + d, SIDEBAR_MIN, SIDEBAR_MAX))}
        onReset={() => setSideW(clamp(sidebarWidth, SIDEBAR_MIN, SIDEBAR_MAX))}
      />
      {main}
    </div>
  ) : (
    main
  );
  const withSecondary = secondarySidebar && !hideSecondary ? (
    <div className="flex min-h-0 flex-1">
      {withSidebar}
      <ResizeHandle
        orientation="vertical"
        invert
        label="Resize secondary sidebar"
        onDrag={(d) => setSecondaryW((w) => clamp(w + d, SIDEBAR_MIN, SIDEBAR_MAX))}
        onKeyStep={(d) => setSecondaryW((w) => clamp(w + d, SIDEBAR_MIN, SIDEBAR_MAX))}
        onReset={() => setSecondaryW(clamp(320, SIDEBAR_MIN, SIDEBAR_MAX))}
      />
      <aside className="flex min-h-0 shrink-0 flex-col border-l bg-card" style={{ width: secondaryW }}>
        {secondarySidebar}
      </aside>
    </div>
  ) : (
    withSidebar
  );

  return (
    <div ref={rootRef} className={cn("flex h-full min-h-0 w-full flex-col bg-background text-foreground", className)}>
      {titleBar}
      <div className="flex min-h-0 flex-1">
        {activityBar}
        {withSecondary}
      </div>
      {statusBar}
    </div>
  );
}

/* ----- TitleBar: window title and the project name ----- */

export interface TitleBarProps {
  title: string;
  /** Project or workspace name, shown next to the title. */
  project?: string;
  /** Left slot, such as a menu bar. */
  leading?: React.ReactNode;
  /** Right slot, such as a workspace switcher or account. */
  trailing?: React.ReactNode;
  className?: string;
}

export function TitleBar({ title, project, leading, trailing, className }: TitleBarProps) {
  return (
    <header className={cn("flex h-9 shrink-0 items-center gap-2 border-b bg-card px-2 text-xs", className)}>
      {leading}
      <div className="pointer-events-none flex min-w-0 flex-1 items-center justify-center gap-1.5 truncate text-muted-foreground">
        <span className="truncate font-medium text-foreground">{title}</span>
        {project && <span className="truncate">— {project}</span>}
      </div>
      {trailing}
    </header>
  );
}

/* ----- ActivityBar: primary navigation icons on the far left ----- */

export interface ActivityItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** Shows a count badge, such as the number of problems. */
  badge?: number;
}

export interface ActivityBarProps {
  items: ActivityItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
  /** Items pinned to the bottom, such as Settings and Account. */
  bottomItems?: ActivityItem[];
  label?: string;
}

/** Icon navigation. Clicking the active item again hides its sidebar, which the parent decides. */
export function ActivityBar({ items, activeId, onSelect, bottomItems = [], label = "Activity bar" }: ActivityBarProps) {
  const render = (item: ActivityItem) => {
    const active = item.id === activeId;
    return (
      <div key={item.id} className="relative flex justify-center">
        <IconButton
          label={item.label}
          variant="ghost"
          size="icon"
          aria-pressed={active}
          onClick={() => onSelect(item.id)}
          className={cn(
            "size-10 rounded-xl text-muted-foreground transition-colors hover:text-foreground",
            active && "bg-primary/15 text-primary hover:text-primary",
          )}
          icon={item.icon}
        />
        {active && <span className="absolute inset-y-2 -left-1.5 w-1 rounded-full bg-primary" aria-hidden />}
        {!!item.badge && (
          <span className="pointer-events-none absolute top-0.5 right-1 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] leading-4 font-semibold text-primary-foreground ring-2 ring-card">
            {item.badge}
          </span>
        )}
      </div>
    );
  };
  return (
    <nav aria-label={label} className="flex w-14 shrink-0 flex-col justify-between border-r bg-card px-1.5 py-2">
      <div className="flex flex-col gap-1">{items.map(render)}</div>
      <div className="flex flex-col gap-1">{bottomItems.map(render)}</div>
    </nav>
  );
}

/* ----- Toolbar: context-specific actions in a row ----- */

export interface ToolbarAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
}

export interface ToolbarProps {
  actions: (ToolbarAction | "separator")[];
  label?: string;
  /** Put the actions at the right edge. */
  align?: "start" | "end";
  className?: string;
}

export function Toolbar({ actions, label = "Toolbar", align = "start", className }: ToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={cn("flex h-8 shrink-0 items-center gap-0.5 border-b px-1", align === "end" && "justify-end", className)}
    >
      {actions.map((a, i) =>
        a === "separator" ? (
          <Separator key={`sep-${i}`} orientation="vertical" className="mx-1 h-4" />
        ) : (
          <IconButton
            key={a.id}
            label={a.label}
            icon={a.icon}
            size="icon-sm"
            disabled={a.disabled}
            onClick={a.onClick}
          />
        ),
      )}
    </div>
  );
}

/* ----- PanelHeader: a heading with actions for any panel ----- */

export interface PanelHeaderProps {
  title: string;
  /** Actions shown at the right, usually IconButtons. */
  actions?: React.ReactNode;
  /** Shows a close button when provided. */
  onClose?: () => void;
  className?: string;
}

export function PanelHeader({ title, actions, onClose, className }: PanelHeaderProps) {
  return (
    <div className={cn("flex h-8 shrink-0 items-center gap-1 border-b px-3", className)}>
      <h3 className="min-w-0 flex-1 truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </h3>
      {actions}
      {onClose && <IconButton label={`Close ${title}`} icon={<X className="size-3.5" />} size="icon-xs" onClick={onClose} />}
    </div>
  );
}

/* ----- Sidebar: a titled region with an optional header ----- */

export interface SidebarProps {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Sidebar({ title, actions, children, className }: SidebarProps) {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <PanelHeader title={title} actions={actions} />
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </div>
  );
}

/* ----- Panel: a bottom or side tool area with a header and a dock-side switch ----- */

export type DockSide = "bottom" | "left" | "right";

export interface PanelProps {
  title: string;
  children: React.ReactNode;
  /** Actions at the right of the header. */
  actions?: React.ReactNode;
  /** Shows the dock buttons when provided. */
  dock?: DockSide;
  onDockChange?: (side: DockSide) => void;
  onClose?: () => void;
  className?: string;
}

const DOCK_ICON = { bottom: PanelBottom, left: PanelLeft, right: PanelRight } as const;

export function Panel({ title, children, actions, dock, onDockChange, onClose, className }: PanelProps) {
  return (
    <section aria-label={title} className={cn("flex min-h-0 min-w-0 flex-1 flex-col bg-background", className)}>
      <PanelHeader
        title={title}
        onClose={onClose}
        actions={
          <>
            {actions}
            {dock &&
              onDockChange &&
              (Object.keys(DOCK_ICON) as DockSide[]).map((side) => {
                const Icon = DOCK_ICON[side];
                return (
                  <IconButton
                    key={side}
                    label={`Dock ${side}`}
                    icon={<Icon className="size-3.5" />}
                    size="icon-xs"
                    aria-pressed={dock === side}
                    className={cn(dock === side && "bg-accent")}
                    onClick={() => onDockChange(side)}
                  />
                );
              })}
          </>
        }
      />
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </section>
  );
}

/* ----- DockPanel: a panel that moves between the bottom and the sides ----- */

export interface DockPanelProps extends Omit<PanelProps, "dock" | "onDockChange"> {
  defaultDock?: DockSide;
  /** Called after the user moves the panel. */
  onDock?: (side: DockSide) => void;
}

/** A panel the user can move to the bottom, left or right. It keeps its contents when moved. */
export function DockPanel({ defaultDock = "bottom", onDock, ...props }: DockPanelProps) {
  const [dock, setDock] = React.useState<DockSide>(defaultDock);
  return (
    <Panel
      {...props}
      dock={dock}
      onDockChange={(side) => {
        setDock(side);
        onDock?.(side);
      }}
    />
  );
}

/* ----- FloatingPanel: a detached window you can drag by its header ----- */

export interface FloatingPanelProps {
  title: string;
  children: React.ReactNode;
  /** Starting position in px from the top-left of the container. */
  initialX?: number;
  initialY?: number;
  width?: number;
  height?: number;
  onClose?: () => void;
  className?: string;
}

/** A tool window that floats above the editor. Drag the header to move it. */
export function FloatingPanel({
  title,
  children,
  initialX = 96,
  initialY = 96,
  width = 320,
  height = 220,
  onClose,
  className,
}: FloatingPanelProps) {
  const [pos, setPos] = React.useState({ x: initialX, y: initialY });
  const drag = React.useRef<{ dx: number; dy: number } | null>(null);

  return (
    <div
      role="dialog"
      aria-label={title}
      style={{ left: pos.x, top: pos.y, width, height }}
      className={cn("absolute z-30 flex flex-col overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg", className)}
    >
      <div
        className="flex h-8 shrink-0 cursor-move items-center gap-1 border-b px-2 select-none"
        onPointerDown={(e) => {
          drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setPos({
            x: Math.max(0, e.clientX - drag.current.dx),
            y: Math.max(0, e.clientY - drag.current.dy),
          });
        }}
        onPointerUp={() => (drag.current = null)}
      >
        <GripHorizontal className="size-3.5 text-muted-foreground" aria-hidden />
        <span className="flex-1 truncate text-xs font-medium">{title}</span>
        {onClose && (
          <IconButton label={`Close ${title}`} icon={<Minus className="size-3.5 rotate-90" />} size="icon-xs" onClick={onClose} />
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-2 text-sm">{children}</div>
    </div>
  );
}

