import * as React from "react";
import {
  File,
  FileCode2,
  FileImage,
  FileJson,
  FileText,
  Folder,
  Link2,
  FileTerminal,
  Braces,
} from "lucide-react";
import { TreeView, type TreeNode } from "@/components/TreeView";
import { EmptyState } from "@/components/StateViews";
import { cn } from "@/lib/utils";

/* ----- FileIcon: an icon chosen from the file name ----- */

const ICON_FOR_EXT: Record<string, { icon: React.ElementType; tone: string }> = {
  ts: { icon: FileCode2, tone: "text-sky-500" },
  tsx: { icon: FileCode2, tone: "text-sky-500" },
  js: { icon: FileCode2, tone: "text-yellow-500" },
  jsx: { icon: FileCode2, tone: "text-yellow-500" },
  py: { icon: FileCode2, tone: "text-emerald-500" },
  rs: { icon: FileCode2, tone: "text-orange-500" },
  go: { icon: FileCode2, tone: "text-cyan-500" },
  json: { icon: FileJson, tone: "text-amber-500" },
  md: { icon: FileText, tone: "text-blue-400" },
  txt: { icon: FileText, tone: "text-muted-foreground" },
  sh: { icon: FileTerminal, tone: "text-green-500" },
  png: { icon: FileImage, tone: "text-purple-400" },
  jpg: { icon: FileImage, tone: "text-purple-400" },
  svg: { icon: FileImage, tone: "text-purple-400" },
  css: { icon: Braces, tone: "text-pink-400" },
};

/** Icon for a file name, or for a folder or symlink. */
export function FileIcon({
  name,
  kind = "file",
  open = false,
  className,
}: {
  name: string;
  kind?: "file" | "folder" | "symlink";
  open?: boolean;
  className?: string;
}) {
  if (kind === "folder") return <Folder aria-hidden className={cn("size-4 text-amber-400", open && "fill-amber-400/30", className)} />;
  if (kind === "symlink") return <Link2 aria-hidden className={cn("size-4 text-muted-foreground", className)} />;
  const ext = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
  const entry = ICON_FOR_EXT[ext];
  const Icon = entry?.icon ?? File;
  return <Icon aria-hidden className={cn("size-4", entry?.tone ?? "text-muted-foreground", className)} />;
}

/* ----- FileExplorer: a project tree with icons and a context menu ----- */

export interface ExplorerEntry {
  /** Full path, unique. Used as the node id. */
  path: string;
  name: string;
  kind: "file" | "folder" | "symlink";
  children?: ExplorerEntry[];
}

export interface FileExplorerProps {
  entries: ExplorerEntry[];
  selectedPath?: string | null;
  onOpen?: (entry: ExplorerEntry) => void;
  defaultExpandedPaths?: string[];
  title?: string;
  className?: string;
}

function toNodes(entries: ExplorerEntry[], open: Set<string>, byId: Map<string, ExplorerEntry>): TreeNode[] {
  return entries.map((e) => {
    byId.set(e.path, e);
    return {
      id: e.path,
      label: e.name,
      icon: <FileIcon name={e.name} kind={e.kind} open={open.has(e.path)} />,
      children: e.kind === "folder" && e.children ? toNodes(e.children, open, byId) : undefined,
    };
  });
}

/** Project file tree. Folders expand, files open on double-click or Enter. */
export function FileExplorer({
  entries,
  selectedPath = null,
  onOpen,
  defaultExpandedPaths = [],
  title = "Explorer",
  className,
}: FileExplorerProps) {
  const [expanded, setExpanded] = React.useState<string[]>(defaultExpandedPaths);
  const byId = new Map<string, ExplorerEntry>();
  const nodes = toNodes(entries, new Set(expanded), byId);
  if (entries.length === 0) {
    return <EmptyState title="No files" description="This folder is empty." className={className} />;
  }
  return (
    <TreeView
      label={title}
      nodes={nodes}
      selectedId={selectedPath}
      expandedIds={expanded}
      onExpandedChange={setExpanded}
      onSelect={(n) => {
        const entry = byId.get(n.id);
        if (entry && entry.kind !== "folder") onOpen?.(entry);
      }}
      className={className}
    />
  );
}

/* ----- FileTreeItem: one row, for when you build your own tree ----- */

export interface FileTreeItemProps {
  name: string;
  kind: "file" | "folder" | "symlink";
  depth?: number;
  open?: boolean;
  selected?: boolean;
  /** Changed in source control, shown as a colored dot. */
  status?: "modified" | "added" | "deleted" | "untracked";
  onClick?: () => void;
  className?: string;
}

const STATUS_TONE = {
  modified: "bg-amber-400",
  added: "bg-emerald-500",
  deleted: "bg-red-500",
  untracked: "bg-muted-foreground",
} as const;

/** A single explorer row with depth indentation, a git status dot, and a selected state. */
export function FileTreeItem({ name, kind, depth = 0, open, selected, status, onClick, className }: FileTreeItemProps) {
  return (
    <div
      role="treeitem"
      aria-level={depth + 1}
      aria-selected={selected}
      aria-expanded={kind === "folder" ? !!open : undefined}
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick?.()}
      style={{ paddingLeft: 8 + depth * 14 }}
      className={cn(
        "flex h-7 cursor-pointer items-center gap-1.5 rounded-md pr-2 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        selected && "bg-primary/20",
        className,
      )}
    >
      <FileIcon name={name} kind={kind} open={open} />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      {status && <span aria-label={status} className={cn("size-1.5 shrink-0 rounded-full", STATUS_TONE[status])} />}
    </div>
  );
}

/* ----- FindReplace: find and replace within one document ----- */

export interface FindReplaceProps {
  text: string;
  onReplace: (next: string) => void;
  /** Called with the match offset so the editor can scroll to it. */
  onFocusMatch?: (index: number, count: number) => void;
  className?: string;
}

/** Find and replace inside one text. Enter moves to the next match, Shift+Enter to the previous. */
export function FindReplace({ text, onReplace, onFocusMatch, className }: FindReplaceProps) {
  const [query, setQuery] = React.useState("");
  const [replacement, setReplacement] = React.useState("");
  const [caseSensitive, setCaseSensitive] = React.useState(false);
  const [current, setCurrent] = React.useState(0);

  const matches = React.useMemo(() => {
    if (!query) return [] as number[];
    const hay = caseSensitive ? text : text.toLowerCase();
    const needle = caseSensitive ? query : query.toLowerCase();
    const found: number[] = [];
    let i = hay.indexOf(needle);
    while (i !== -1) {
      found.push(i);
      i = hay.indexOf(needle, i + needle.length);
    }
    return found;
  }, [text, query, caseSensitive]);

  const step = (dir: 1 | -1) => {
    if (!matches.length) return;
    const next = (current + dir + matches.length) % matches.length;
    setCurrent(next);
    onFocusMatch?.(matches[next]!, matches.length);
  };

  const replaceOne = () => {
    if (!matches.length) return;
    const at = matches[Math.min(current, matches.length - 1)]!;
    onReplace(text.slice(0, at) + replacement + text.slice(at + query.length));
  };

  const replaceAll = () => {
    if (!matches.length) return;
    onReplace(text.split(query).join(replacement));
  };

  return (
    <div className={cn("flex flex-col gap-2 rounded-lg border bg-card p-2 text-sm", className)}>
      <div className="flex items-center gap-2">
        <input
          aria-label="Find"
          placeholder="Find"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCurrent(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") step(e.shiftKey ? -1 : 1);
          }}
          className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="button"
          aria-pressed={caseSensitive}
          onClick={() => setCaseSensitive((c) => !c)}
          className="h-8 rounded-md border px-2 text-xs aria-pressed:bg-accent"
        >
          Aa
        </button>
        <span className="w-20 text-right text-xs tabular-nums text-muted-foreground" aria-live="polite">
          {matches.length ? `${current + 1} of ${matches.length}` : query ? "No results" : ""}
        </span>
        <button type="button" aria-label="Previous match" onClick={() => step(-1)} className="h-8 rounded-md border px-2">↑</button>
        <button type="button" aria-label="Next match" onClick={() => step(1)} className="h-8 rounded-md border px-2">↓</button>
      </div>
      <div className="flex items-center gap-2">
        <input
          aria-label="Replace"
          placeholder="Replace"
          value={replacement}
          onChange={(e) => setReplacement(e.target.value)}
          className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button type="button" onClick={replaceOne} disabled={!matches.length} className="h-8 rounded-md border px-2 disabled:opacity-50">Replace</button>
        <button type="button" onClick={replaceAll} disabled={!matches.length} className="h-8 rounded-md border px-2 disabled:opacity-50">Replace all</button>
      </div>
    </div>
  );
}

/* ----- SearchResult: a match with the line of code around it ----- */

export interface SearchResultProps {
  file: string;
  line: number;
  /** The whole line the match is on. */
  lineText: string;
  /** Start and end offsets of the match inside lineText. */
  range: [number, number];
  onOpen?: () => void;
  className?: string;
}

/** One search hit with the match highlighted. Click to open the file at that line. */
export function SearchResult({ file, line, lineText, range, onOpen, className }: SearchResultProps) {
  const [start, end] = range;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn("flex w-full flex-col gap-0.5 rounded-md px-2 py-1 text-left font-mono text-xs hover:bg-accent", className)}
    >
      <span className="text-[11px] text-muted-foreground">
        {file}:{line}
      </span>
      <span className="truncate text-foreground">
        {lineText.slice(0, start)}
        <mark className="rounded-sm bg-primary/30 text-foreground">{lineText.slice(start, end)}</mark>
        {lineText.slice(end)}
      </span>
    </button>
  );
}

/* ----- OutlineView: the symbols in a file, as a tree ----- */

export interface OutlineSymbol {
  id: string;
  name: string;
  kind: "function" | "class" | "variable" | "interface" | "module";
  line: number;
  children?: OutlineSymbol[];
}

const KIND_TONE: Record<OutlineSymbol["kind"], string> = {
  function: "text-purple-400",
  class: "text-amber-400",
  variable: "text-sky-400",
  interface: "text-emerald-400",
  module: "text-muted-foreground",
};

/** Functions, classes and other symbols in a file. Pick one to jump to its line. */
export function OutlineView({
  symbols,
  onSelect,
  className,
}: {
  symbols: OutlineSymbol[];
  onSelect?: (symbol: OutlineSymbol) => void;
  className?: string;
}) {
  const nodes = (list: OutlineSymbol[]): TreeNode[] =>
    list.map((s) => ({
      id: s.id,
      label: `${s.name}`,
      icon: <span className={cn("font-mono text-[10px] uppercase", KIND_TONE[s.kind])}>{s.kind.slice(0, 2)}</span>,
      children: s.children ? nodes(s.children) : undefined,
    }));
  const byId = new Map<string, OutlineSymbol>();
  const index = (list: OutlineSymbol[]) => list.forEach((s) => (byId.set(s.id, s), s.children && index(s.children)));
  index(symbols);
  if (!symbols.length) return <EmptyState title="No symbols" description="This file has no functions or classes." className={className} />;
  return (
    <TreeView
      label="Outline"
      nodes={nodes(symbols)}
      defaultExpandedIds={symbols.map((s) => s.id)}
      onSelect={(n) => {
        const s = byId.get(n.id);
        if (s) onSelect?.(s);
      }}
      className={className}
    />
  );
}

/* ----- SymbolPicker: type to jump to a symbol ----- */

export function SymbolPicker({
  symbols,
  onPick,
  className,
}: {
  symbols: OutlineSymbol[];
  onPick: (symbol: OutlineSymbol) => void;
  className?: string;
}) {
  const [query, setQuery] = React.useState("");
  const flat: OutlineSymbol[] = [];
  const walk = (list: OutlineSymbol[]) => list.forEach((s) => (flat.push(s), s.children && walk(s.children)));
  walk(symbols);
  const q = query.toLowerCase();
  const results = flat.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 50);
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <input
        aria-label="Go to symbol"
        placeholder="Go to symbol…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="h-8 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <ul className="flex max-h-60 flex-col overflow-auto" role="listbox" aria-label="Symbols">
        {results.map((s) => (
          <li key={s.id}>
            <button type="button" role="option" aria-selected={false} onClick={() => onPick(s)} className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm hover:bg-accent">
              <span className={cn("font-mono text-[10px] uppercase", KIND_TONE[s.kind])}>{s.kind}</span>
              <span className="flex-1 truncate">{s.name}</span>
              <span className="text-xs text-muted-foreground">:{s.line}</span>
            </button>
          </li>
        ))}
        {results.length === 0 && <li className="px-2 py-1 text-sm text-muted-foreground">No matching symbols</li>}
      </ul>
    </div>
  );
}
