import { useState, type KeyboardEvent } from "react";

/**
 * The three kinds of entry in the tree:
 * - "folder": a directory; expands and collapses on click.
 * - "file": a regular file; selecting it calls onSelect.
 * - "symlink": a link to another path; shown distinctly, selecting it calls onSelect.
 */
export type FileNodeType = "folder" | "file" | "symlink";

/**
 * How the tree looks:
 * - "default": icons and indented rows.
 * - "compact": dense rows with no icons, for narrow sidebars.
 * - "boxed": each row is a card with a colored type chip.
 */
export type FileTreeVariant = "default" | "compact" | "boxed";

export interface FileNode {
  name: string;
  /** Unique path, used as the id. */
  path: string;
  /** Defaults to "folder" when children are given, otherwise "file". */
  type?: FileNodeType;
  /** Child entries. Only used by folders. */
  children?: FileNode[];
}

const ICONS: Record<FileNodeType, string> = {
  folder: "▸",
  file: "·",
  symlink: "↪",
};

const CHIP_LABELS: Record<FileNodeType, string> = {
  folder: "DIR",
  file: "FILE",
  symlink: "LINK",
};

/** Resolves a node's type, applying the default when `type` is omitted. */
export function resolveType(node: FileNode): FileNodeType {
  if (node.type) return node.type;
  return node.children ? "folder" : "file";
}

/** Tailwind classes for each variant and row state. */
function listClass(variant: FileTreeVariant, nested: boolean): string {
  if (variant === "boxed") return nested ? "mt-1.5 flex flex-col gap-1.5" : "flex flex-col gap-1.5 p-2 text-[13px]";
  return "m-0 list-none p-0 text-[13px]";
}

function rowClass(type: FileNodeType, variant: FileTreeVariant, selected: boolean): string {
  const parts: string[] = [
    "flex cursor-pointer select-none items-center gap-1.5 whitespace-nowrap text-foreground transition-colors",
  ];
  if (variant === "compact") parts.push("m-0 rounded-none px-1.5 py-px text-xs leading-[18px] gap-0");
  else if (variant === "boxed") parts.push("m-0 rounded-lg border bg-background px-2.5 py-1.5 hover:border-primary");
  else parts.push("mx-1 rounded-md px-2 py-1 hover:bg-accent");
  if (selected) {
    parts.push(variant === "boxed" ? "border-primary" : "bg-primary/20 shadow-[inset_2px_0_0_var(--primary)]");
  }
  if (type === "symlink") parts.push("italic text-[var(--chip-link)]");
  return parts.join(" ");
}

const ICON_CLASS: Record<FileNodeType, string> = {
  folder: "text-[var(--chip-folder)]",
  file: "text-muted-foreground",
  symlink: "text-[var(--chip-link)]",
};

const CHIP_CLASS: Record<FileNodeType, string> = {
  folder: "bg-[var(--chip-folder)]",
  file: "bg-[var(--chip-file)]",
  symlink: "bg-[var(--chip-link)]",
};

export interface FileTreeProps {
  nodes: FileNode[];
  selectedPath?: string | null;
  onSelect: (node: FileNode) => void;
  /** Visual style. Default "default". */
  variant?: FileTreeVariant;
  /** Start every folder expanded. Default false. */
  defaultExpanded?: boolean;
}

/** A nested list of folders and files. Folders expand and collapse on click. */
export function FileTree({
  nodes,
  selectedPath,
  onSelect,
  variant = "default",
  defaultExpanded = false,
}: FileTreeProps) {
  // Arrow keys move focus between visible rows, like a native tree.
  const handleKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const rows = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>('[role="treeitem"]'),
    );
    const current = rows.indexOf(document.activeElement as HTMLElement);
    if (current === -1) return;
    const row = rows[current];

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = rows[current + (e.key === "ArrowDown" ? 1 : -1)];
      next?.focus();
    } else if (e.key === "ArrowRight" && row.getAttribute("aria-expanded") === "false") {
      e.preventDefault();
      row.click();
    } else if (e.key === "ArrowLeft" && row.getAttribute("aria-expanded") === "true") {
      e.preventDefault();
      row.click();
    }
  };

  return (
    <ul
      className={listClass(variant, false)}
      role="tree"
      onKeyDown={handleKeyDown}
    >
      {nodes.map((node) => (
        <FileTreeItem
          key={node.path}
          node={node}
          depth={0}
          selectedPath={selectedPath}
          onSelect={onSelect}
          variant={variant}
          defaultExpanded={defaultExpanded}
        />
      ))}
    </ul>
  );
}

interface ItemProps {
  node: FileNode;
  depth: number;
  selectedPath?: string | null;
  onSelect: (node: FileNode) => void;
  variant: FileTreeVariant;
  defaultExpanded: boolean;
}

function FileTreeItem({
  node,
  depth,
  selectedPath,
  onSelect,
  variant,
  defaultExpanded,
}: ItemProps) {
  const [open, setOpen] = useState(defaultExpanded);
  const type = resolveType(node);
  const isFolder = type === "folder";
  const selected = node.path === selectedPath;

  const handleClick = () => {
    if (isFolder) setOpen((o) => !o);
    else onSelect(node);
  };

  // Boxed rows use a fixed card indent; the others step in by depth.
  const indent = variant === "boxed" ? 6 + depth * 14 : 8 + depth * 12;

  return (
    <li role="none">
      <div
        role="treeitem"
        aria-selected={selected}
        aria-expanded={isFolder ? open : undefined}
        tabIndex={0}
        className={rowClass(type, variant, selected)}
        style={{ paddingLeft: indent }}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") handleClick();
        }}
      >
        {variant !== "compact" && (
          <span className={`w-3 shrink-0 text-center ${ICON_CLASS[type]}`} aria-hidden>
            {isFolder && open ? "▾" : ICONS[type]}
          </span>
        )}
        <span className={`${isFolder ? "font-semibold " : ""}${variant === "compact" && !selected && !isFolder ? "text-muted-foreground" : ""}`}>{node.name}</span>
        {type === "symlink" && variant === "default" && (
          <span className="ml-auto rounded-full border border-current px-1.5 text-[10px] not-italic opacity-70">link</span>
        )}
        {variant === "boxed" && (
          <span className={`ml-auto rounded-full px-1.5 py-px text-[10px] font-bold tracking-wider text-background ${CHIP_CLASS[type]}`}>
            {CHIP_LABELS[type]}
          </span>
        )}
      </div>
      {isFolder && open && (
        <ul className={listClass(variant, true)} role="group">
          {(node.children ?? []).map((child) => (
            <FileTreeItem
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
              variant={variant}
              defaultExpanded={defaultExpanded}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
