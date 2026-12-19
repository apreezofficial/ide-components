import * as React from "react";
import { Check, GitBranch, GitCommit, GitMerge, Plus, Minus, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { IconButton } from "@/components/primitives";
import { FileIcon } from "@/components/Explorer";
import { DiffEditor } from "@/components/Viewers";
import { EmptyState } from "@/components/StateViews";
import { cn } from "@/lib/utils";

/* ----- GitChangesList: modified, added, deleted and untracked files ----- */

export type ChangeStatus = "modified" | "added" | "deleted" | "untracked" | "renamed";

export interface GitChange {
  path: string;
  status: ChangeStatus;
  staged: boolean;
}

const STATUS_LETTER: Record<ChangeStatus, { letter: string; tone: string }> = {
  modified: { letter: "M", tone: "text-amber-500" },
  added: { letter: "A", tone: "text-emerald-500" },
  deleted: { letter: "D", tone: "text-red-500" },
  untracked: { letter: "U", tone: "text-muted-foreground" },
  renamed: { letter: "R", tone: "text-sky-500" },
};

export interface GitChangesListProps {
  changes: GitChange[];
  selectedPath?: string | null;
  onSelect?: (change: GitChange) => void;
  onToggleStaged?: (change: GitChange) => void;
  className?: string;
}

/** Changed files, split into staged and unstaged groups. */
export function GitChangesList({ changes, selectedPath, onSelect, onToggleStaged, className }: GitChangesListProps) {
  if (!changes.length) return <EmptyState title="No changes" description="Edited files appear here." className={className} />;
  const groups = [
    { title: "Staged", items: changes.filter((c) => c.staged) },
    { title: "Changes", items: changes.filter((c) => !c.staged) },
  ].filter((g) => g.items.length);
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {groups.map((g) => (
        <section key={g.title}>
          <h4 className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {g.title} <span className="tabular-nums">{g.items.length}</span>
          </h4>
          <ul className="flex flex-col">
            {g.items.map((c) => {
              const s = STATUS_LETTER[c.status];
              const name = c.path.split("/").pop() ?? c.path;
              return (
                <li key={`${g.title}-${c.path}`} className={cn("flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-accent", selectedPath === c.path && "bg-primary/20")}>
                  <Checkbox
                    aria-label={`${c.staged ? "Unstage" : "Stage"} ${c.path}`}
                    checked={c.staged}
                    onCheckedChange={() => onToggleStaged?.(c)}
                  />
                  <button type="button" onClick={() => onSelect?.(c)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                    <FileIcon name={name} />
                    <span className="truncate">{name}</span>
                    <span className="truncate text-xs text-muted-foreground">{c.path.slice(0, c.path.length - name.length)}</span>
                  </button>
                  <span className={cn("font-mono text-xs font-semibold", s.tone)} aria-label={c.status}>{s.letter}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ----- GitDiffViewer: the diff for one changed file ----- */

export function GitDiffViewer({ path, original, modified, className }: { path: string; original: string; modified: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <GitBranch className="size-3.5" aria-hidden />
        <span className="font-mono">{path}</span>
      </div>
      <DiffEditor original={original} modified={modified} />
    </div>
  );
}

/* ----- CommitInput: the message box and commit button ----- */

export interface CommitInputProps {
  stagedCount: number;
  onCommit: (message: string) => void;
  /** Maximum summary length. Default 72. */
  summaryLimit?: number;
  className?: string;
}

export function CommitInput({ stagedCount, onCommit, summaryLimit = 72, className }: CommitInputProps) {
  const [message, setMessage] = React.useState("");
  const summary = message.split("\n")[0] ?? "";
  const tooLong = summary.length > summaryLimit;
  const can = stagedCount > 0 && message.trim().length > 0 && !tooLong;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Textarea
        aria-label="Commit message"
        placeholder="Message (Ctrl+Enter to commit)"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && can) {
            onCommit(message.trim());
            setMessage("");
          }
        }}
        className="min-h-16 text-sm"
      />
      <div className="flex items-center justify-between text-xs">
        <span className={cn("tabular-nums", tooLong ? "text-red-500" : "text-muted-foreground")}>{summary.length}/{summaryLimit}</span>
        <Button
          size="sm"
          disabled={!can}
          onClick={() => {
            onCommit(message.trim());
            setMessage("");
          }}
        >
          <Check className="size-3.5" /> Commit {stagedCount > 0 ? `${stagedCount} staged` : ""}
        </Button>
      </div>
    </div>
  );
}

/* ----- CommitHistory: the list of commits ----- */

export interface Commit {
  id: string;
  message: string;
  author: string;
  date: string;
  refs?: string[];
}

export function CommitHistory({ commits, onSelect, selectedId, className }: { commits: Commit[]; onSelect?: (c: Commit) => void; selectedId?: string | null; className?: string }) {
  if (!commits.length) return <EmptyState title="No commits yet" className={className} />;
  return (
    <ul className={cn("flex flex-col", className)} aria-label="Commit history">
      {commits.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            onClick={() => onSelect?.(c)}
            aria-current={c.id === selectedId}
            className={cn("flex w-full flex-col gap-0.5 rounded-md px-2 py-1.5 text-left hover:bg-accent", c.id === selectedId && "bg-primary/20")}
          >
            <span className="flex items-center gap-2 text-sm">
              <GitCommit className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
              <span className="truncate">{c.message}</span>
              {c.refs?.map((r) => <Badge key={r} variant="outline" className="shrink-0">{r}</Badge>)}
            </span>
            <span className="pl-5 text-xs text-muted-foreground">{c.author} · {c.date} · <code className="font-mono">{c.id.slice(0, 7)}</code></span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ----- BranchPicker: switch or create branches ----- */

export interface BranchPickerProps {
  branches: string[];
  current: string;
  onCheckout: (branch: string) => void;
  onCreate?: (name: string) => void;
  className?: string;
}

export function BranchPicker({ branches, current, onCheckout, onCreate, className }: BranchPickerProps) {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const shown = branches.filter((b) => b.toLowerCase().includes(q));
  const exact = branches.some((b) => b.toLowerCase() === q);
  return (
    <div className={cn("flex flex-col gap-2 text-sm", className)}>
      <input
        aria-label="Find or create branch"
        placeholder="Find or create a branch"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && q && onCreate && !exact) {
            onCreate(query.trim());
            setQuery("");
          }
        }}
        className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <ul className="flex max-h-56 flex-col overflow-auto" aria-label="Branches">
        {shown.map((b) => (
          <li key={b}>
            <button type="button" onClick={() => onCheckout(b)} className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left hover:bg-accent">
              <GitBranch className="size-3.5 text-muted-foreground" aria-hidden />
              <span className="flex-1 truncate">{b}</span>
              {b === current && <Check className="size-3.5" aria-label="current" />}
            </button>
          </li>
        ))}
      </ul>
      {onCreate && q && !exact && (
        <button type="button" onClick={() => { onCreate(query.trim()); setQuery(""); }} className="flex items-center gap-2 rounded-md px-2 py-1 text-left text-primary hover:bg-accent">
          <Plus className="size-3.5" /> Create branch “{query.trim()}”
        </button>
      )}
    </div>
  );
}

/* ----- GitGraph: commit lanes drawn as SVG ----- */

export interface GraphCommit {
  id: string;
  message: string;
  /** Lane index (column) for this commit. */
  lane: number;
  /** Ids of the parent commits. */
  parents: string[];
}

export function GitGraph({ commits, rowHeight = 28, laneWidth = 14, className }: { commits: GraphCommit[]; rowHeight?: number; laneWidth?: number; className?: string }) {
  const index = new Map(commits.map((c, i) => [c.id, i]));
  const colors = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#f472b6"];
  const maxLane = Math.max(0, ...commits.map((c) => c.lane));
  const width = (maxLane + 1) * laneWidth + 8;
  const x = (lane: number) => 8 + lane * laneWidth;
  const height = commits.length * rowHeight;
  return (
    <div className={cn("flex overflow-hidden rounded-lg border bg-card", className)}>
      <svg width={width} height={height} className="shrink-0" aria-hidden>
        {commits.flatMap((c) =>
          c.parents.map((p) => {
            const pi = index.get(p);
            if (pi === undefined) return null;
            const parent = commits[pi]!;
            const y1 = commits.indexOf(c) * rowHeight + rowHeight / 2;
            const y2 = pi * rowHeight + rowHeight / 2;
            return (
              <path
                key={`${c.id}-${p}`}
                d={`M ${x(c.lane)} ${y1} C ${x(c.lane)} ${(y1 + y2) / 2}, ${x(parent.lane)} ${(y1 + y2) / 2}, ${x(parent.lane)} ${y2}`}
                stroke={colors[c.lane % colors.length]}
                strokeWidth={2}
                fill="none"
              />
            );
          }),
        )}
        {commits.map((c, i) => (
          <circle key={c.id} cx={x(c.lane)} cy={i * rowHeight + rowHeight / 2} r={4} fill={colors[c.lane % colors.length]} />
        ))}
      </svg>
      <ul className="min-w-0 flex-1">
        {commits.map((c) => (
          <li key={c.id} style={{ height: rowHeight }} className="flex items-center truncate pr-3 text-sm">
            <span className="truncate">{c.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ----- BlameAnnotation: who last changed a line ----- */

export function BlameAnnotation({ author, date, commit, summary, className }: { author: string; date: string; commit: string; summary: string; className?: string }) {
  return (
    <span className={cn("inline-flex max-w-full items-center gap-2 truncate font-mono text-[11px] text-muted-foreground", className)} title={summary}>
      <code>{commit.slice(0, 7)}</code>
      <span className="truncate">{author}, {date}</span>
    </span>
  );
}

/* ----- StashManager: stashes you can apply, pop or drop ----- */

export interface Stash {
  id: string;
  message: string;
  date: string;
}

export function StashManager({ stashes, onApply, onDrop, className }: { stashes: Stash[]; onApply: (s: Stash) => void; onDrop: (s: Stash) => void; className?: string }) {
  if (!stashes.length) return <EmptyState title="No stashes" description="Stash changes to set them aside." icon={<Archive className="size-8" />} className={className} />;
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card", className)} aria-label="Stashes">
      {stashes.map((s) => (
        <li key={s.id} className="flex items-center gap-2 px-3 py-2 text-sm">
          <div className="min-w-0 flex-1">
            <div className="truncate">{s.message}</div>
            <div className="text-xs text-muted-foreground">{s.date}</div>
          </div>
          <Button size="sm" variant="outline" onClick={() => onApply(s)}>Apply</Button>
          <IconButton label={`Drop ${s.message}`} icon={<Minus className="size-3.5" />} size="icon-sm" onClick={() => onDrop(s)} />
        </li>
      ))}
    </ul>
  );
}

/* ----- MergeConflictEditor: choose each side of a conflict ----- */

export interface Conflict {
  id: string;
  file: string;
  current: string;
  incoming: string;
  resolved?: "current" | "incoming" | "both";
}

export function MergeConflictEditor({ conflicts, onResolve, className }: { conflicts: Conflict[]; onResolve: (id: string, choice: "current" | "incoming" | "both") => void; className?: string }) {
  const open = conflicts.filter((c) => !c.resolved).length;
  if (!conflicts.length) return <EmptyState title="No conflicts" className={className} />;
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <GitMerge className="size-3.5" aria-hidden /> {open} conflict{open === 1 ? "" : "s"} to resolve
      </div>
      {conflicts.map((c) => (
        <div key={c.id} className="overflow-hidden rounded-lg border">
          <div className="flex items-center justify-between border-b bg-card px-3 py-1.5 text-xs">
            <span className="font-mono">{c.file}</span>
            {c.resolved && <Badge variant="secondary">resolved: {c.resolved}</Badge>}
          </div>
          <div className="grid grid-cols-2 gap-px bg-border font-mono text-xs">
            <pre className="bg-emerald-500/10 p-2 whitespace-pre-wrap"><span className="block text-[10px] text-muted-foreground">Current</span>{c.current}</pre>
            <pre className="bg-sky-500/10 p-2 whitespace-pre-wrap"><span className="block text-[10px] text-muted-foreground">Incoming</span>{c.incoming}</pre>
          </div>
          <div className="flex gap-2 p-2">
            <Button size="sm" variant="outline" onClick={() => onResolve(c.id, "current")}>Accept current</Button>
            <Button size="sm" variant="outline" onClick={() => onResolve(c.id, "incoming")}>Accept incoming</Button>
            <Button size="sm" variant="outline" onClick={() => onResolve(c.id, "both")}>Accept both</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ----- SourceControlPanel: the pieces together ----- */

export interface SourceControlPanelProps {
  branch: string;
  changes: GitChange[];
  onToggleStaged: (change: GitChange) => void;
  onCommit: (message: string) => void;
  commits: Commit[];
  className?: string;
}

/** A full source-control sidebar: current branch, staged changes, a commit box, and history. */
export function SourceControlPanel({ branch, changes, onToggleStaged, onCommit, commits, className }: SourceControlPanelProps) {
  const staged = changes.filter((c) => c.staged).length;
  return (
    <div className={cn("flex flex-col gap-4 p-3", className)}>
      <div className="flex items-center gap-2 text-sm">
        <GitBranch className="size-4" aria-hidden />
        <span className="font-medium">{branch}</span>
        <Badge variant="outline" className="ml-auto">{changes.length} changed</Badge>
      </div>
      <CommitInput stagedCount={staged} onCommit={onCommit} />
      <GitChangesList changes={changes} onToggleStaged={onToggleStaged} />
      <section>
        <h4 className="pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">History</h4>
        <CommitHistory commits={commits} />
      </section>
    </div>
  );
}
