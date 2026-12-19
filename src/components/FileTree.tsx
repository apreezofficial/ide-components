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
      className={`filetree filetree--${variant}`}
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
        className={`filetree__row filetree__row--${type}${selected ? " filetree__row--selected" : ""}`}
        style={{ paddingLeft: indent }}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") handleClick();
        }}
      >
        {variant !== "compact" && (
          <span className="filetree__icon" aria-hidden>
            {isFolder && open ? "▾" : ICONS[type]}
          </span>
        )}
        <span className="filetree__name">{node.name}</span>
        {type === "symlink" && variant === "default" && (
          <span className="filetree__badge">link</span>
        )}
        {variant === "boxed" && (
          <span className={`filetree__chip filetree__chip--${type}`}>
            {CHIP_LABELS[type]}
          </span>
        )}
      </div>
      {isFolder && open && (
        <ul className={`filetree filetree--${variant}`} role="group">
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
