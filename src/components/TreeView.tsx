import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TreeNode {
  id: string;
  label: string;
  icon?: React.ReactNode;
  children?: TreeNode[];
}

export interface TreeViewProps {
  nodes: TreeNode[];
  /** Id of the selected node. */
  selectedId?: string | null;
  onSelect?: (node: TreeNode) => void;
  /** Ids of expanded nodes. When omitted, the tree manages expansion itself. */
  expandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
  defaultExpandedIds?: string[];
  label: string;
  className?: string;
}

interface Row {
  node: TreeNode;
  depth: number;
  parentId: string | null;
}

/** Flatten the visible rows so arrow keys can move through them. */
function visibleRows(nodes: TreeNode[], expanded: Set<string>, depth = 0, parentId: string | null = null): Row[] {
  return nodes.flatMap((node) => {
    const row: Row = { node, depth, parentId };
    if (node.children?.length && expanded.has(node.id)) {
      return [row, ...visibleRows(node.children, expanded, depth + 1, node.id)];
    }
    return [row];
  });
}

/** A hierarchy with expand and collapse. Arrow keys move, Right and Left expand and collapse. */
export function TreeView({
  nodes,
  selectedId,
  onSelect,
  expandedIds,
  onExpandedChange,
  defaultExpandedIds = [],
  label,
  className,
}: TreeViewProps) {
  const [internal, setInternal] = React.useState(() => new Set(defaultExpandedIds));
  const expanded = expandedIds ? new Set(expandedIds) : internal;
  const rows = visibleRows(nodes, expanded);
  const [focusId, setFocusId] = React.useState<string | null>(null);
  const refs = React.useRef(new Map<string, HTMLDivElement>());

  const setExpanded = (next: Set<string>) => {
    if (onExpandedChange) onExpandedChange([...next]);
    if (!expandedIds) setInternal(next);
  };

  const toggle = (id: string) => {
    const next = new Set(expanded);
    next.has(id) ? next.delete(id) : next.add(id);
    setExpanded(next);
  };

  const focusRow = (id: string) => {
    setFocusId(id);
    refs.current.get(id)?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, row: Row, index: number) => {
    const { node } = row;
    const hasChildren = !!node.children?.length;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (rows[index + 1]) focusRow(rows[index + 1].node.id);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (rows[index - 1]) focusRow(rows[index - 1].node.id);
        break;
      case "ArrowRight":
        e.preventDefault();
        if (hasChildren && !expanded.has(node.id)) toggle(node.id);
        else if (hasChildren && rows[index + 1]) focusRow(rows[index + 1].node.id);
        break;
      case "ArrowLeft":
        e.preventDefault();
        if (hasChildren && expanded.has(node.id)) toggle(node.id);
        else if (row.parentId) focusRow(row.parentId);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (hasChildren) toggle(node.id);
        onSelect?.(node);
        break;
    }
  };

  return (
    <div role="tree" aria-label={label} className={cn("flex flex-col text-sm", className)}>
      {rows.map((row, index) => {
        const { node, depth } = row;
        const hasChildren = !!node.children?.length;
        const isOpen = expanded.has(node.id);
        const selected = selectedId === node.id;
        const tabbable = focusId ? focusId === node.id : index === 0;
        return (
          <div
            key={node.id}
            role="treeitem"
            aria-level={depth + 1}
            aria-selected={selected}
            aria-expanded={hasChildren ? isOpen : undefined}
            tabIndex={tabbable ? 0 : -1}
            ref={(el) => {
              if (el) refs.current.set(node.id, el);
              else refs.current.delete(node.id);
            }}
            onFocus={() => setFocusId(node.id)}
            onKeyDown={(e) => onKeyDown(e, row, index)}
            onClick={() => {
              setFocusId(node.id);
              if (hasChildren) toggle(node.id);
              onSelect?.(node);
            }}
            style={{ paddingLeft: 8 + depth * 14 }}
            className={cn(
              "flex h-7 cursor-pointer items-center gap-1.5 rounded-md pr-2 outline-none",
              "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
              selected && "bg-primary/20 text-foreground",
            )}
          >
            <span className="flex size-4 items-center justify-center text-muted-foreground">
              {hasChildren && (
                <ChevronRight className={cn("size-3.5 transition-transform", isOpen && "rotate-90")} aria-hidden />
              )}
            </span>
            {node.icon && <span className="flex shrink-0 items-center">{node.icon}</span>}
            <span className="truncate">{node.label}</span>
          </div>
        );
      })}
    </div>
  );
}
