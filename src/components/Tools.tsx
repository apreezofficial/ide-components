import * as React from "react";
import { AlertCircle, AlertTriangle, Circle, CircleCheck, CircleDot, Play, Plus, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/primitives";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/StateViews";
import { JSONViewer } from "@/components/Viewers";
import { cn } from "@/lib/utils";

/* ----- TerminalTabs: several shell sessions side by side ----- */

export interface TerminalSession {
  id: string;
  title: string;
  running?: boolean;
}

export interface TerminalTabsProps {
  sessions: TerminalSession[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew?: () => void;
  onClose?: (id: string) => void;
  className?: string;
}

export function TerminalTabs({ sessions, activeId, onSelect, onNew, onClose, className }: TerminalTabsProps) {
  return (
    <div role="tablist" aria-label="Terminals" className={cn("flex h-8 shrink-0 items-center gap-0.5 border-b px-1", className)}>
      {sessions.map((s) => {
        const active = s.id === activeId;
        return (
          <div
            key={s.id}
            className={cn("group flex h-7 items-center gap-1.5 rounded-md px-2 text-xs", active ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60")}
          >
            <button type="button" role="tab" aria-selected={active} onClick={() => onSelect(s.id)} className="flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", s.running ? "bg-emerald-500" : "bg-muted-foreground")} aria-hidden />
              {s.title}
            </button>
            {onClose && (
              <button type="button" aria-label={`Close ${s.title}`} onClick={() => onClose(s.id)} className="rounded opacity-0 group-hover:opacity-100 hover:text-foreground">
                <X className="size-3" />
              </button>
            )}
          </div>
        );
      })}
      {onNew && <IconButton label="New terminal" icon={<Plus className="size-3.5" />} size="icon-xs" onClick={onNew} />}
    </div>
  );
}

/* ----- TerminalOutput: command output with ANSI color codes turned into styles ----- */

const ANSI_COLOR: Record<number, string> = {
  31: "text-red-400",
  32: "text-emerald-400",
  33: "text-amber-400",
  34: "text-sky-400",
  35: "text-purple-400",
  36: "text-cyan-400",
  90: "text-muted-foreground",
};

/** Split a line into segments, each with the color its ANSI codes set. */
export function parseAnsi(line: string): { text: string; className: string }[] {
  const out: { text: string; className: string }[] = [];
  const re = /\x1b\[([0-9;]*)m/g;
  let color = "";
  let bold = false;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({ text: line.slice(last, m.index), className: cn(color, bold && "font-semibold") });
    for (const code of m[1]!.split(";").map(Number)) {
      if (code === 0) (color = ""), (bold = false);
      else if (code === 1) bold = true;
      else if (ANSI_COLOR[code]) color = ANSI_COLOR[code]!;
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last), className: cn(color, bold && "font-semibold") });
  return out;
}

export function TerminalOutput({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n");
  return (
    <pre className={cn("overflow-auto rounded-lg bg-card p-3 font-mono text-xs leading-relaxed", className)}>
      {lines.map((l, i) => (
        <div key={i}>
          {parseAnsi(l).map((seg, j) => (
            <span key={j} className={seg.className}>{seg.text}</span>
          ))}
          {l === "" ? " " : null}
        </div>
      ))}
    </pre>
  );
}

/* ----- OutputPanel: build and task output, one channel at a time ----- */

export interface OutputChannel {
  id: string;
  name: string;
  text: string;
}

export function OutputPanel({ channels, className }: { channels: OutputChannel[]; className?: string }) {
  const [active, setActive] = React.useState(channels[0]?.id ?? "");
  const current = channels.find((c) => c.id === active) ?? channels[0];
  if (!current) return <EmptyState title="No output" className={className} />;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <select
        aria-label="Output channel"
        value={current.id}
        onChange={(e) => setActive(e.target.value)}
        className="h-8 w-fit rounded-md border bg-background px-2 text-sm"
      >
        {channels.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      <TerminalOutput text={current.text} />
    </div>
  );
}

/* ----- TaskRunner: run project tasks and see their state ----- */

export interface ProjectTask {
  id: string;
  label: string;
  command: string;
}

export type TaskState = "idle" | "running" | "passed" | "failed";

export function TaskRunner({
  tasks,
  states,
  onRun,
  onStop,
  className,
}: {
  tasks: ProjectTask[];
  states: Record<string, TaskState>;
  onRun: (task: ProjectTask) => void;
  onStop?: (task: ProjectTask) => void;
  className?: string;
}) {
  if (!tasks.length) return <EmptyState title="No tasks" description="Add scripts to package.json to see them here." className={className} />;
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card", className)} aria-label="Tasks">
      {tasks.map((t) => {
        const state = states[t.id] ?? "idle";
        const StateIcon = state === "passed" ? CircleCheck : state === "failed" ? AlertCircle : state === "running" ? CircleDot : Circle;
        return (
          <li key={t.id} className="flex items-center gap-3 px-3 py-2 text-sm">
            <StateIcon
              aria-label={state}
              className={cn("size-4 shrink-0", state === "passed" && "text-emerald-500", state === "failed" && "text-red-500", state === "running" && "animate-pulse text-sky-400", state === "idle" && "text-muted-foreground")}
            />
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{t.label}</div>
              <div className="truncate font-mono text-xs text-muted-foreground">{t.command}</div>
            </div>
            {state === "running" && onStop ? (
              <IconButton label={`Stop ${t.label}`} icon={<Square className="size-3.5" />} size="icon-sm" onClick={() => onStop(t)} />
            ) : (
              <IconButton label={`Run ${t.label}`} icon={<Play className="size-3.5" />} size="icon-sm" onClick={() => onRun(t)} disabled={state === "running"} />
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ----- DiagnosticsPanel and DiagnosticItem: errors and warnings ----- */

export type Severity = "error" | "warning" | "info";

export interface Diagnostic {
  id: string;
  severity: Severity;
  message: string;
  file: string;
  line: number;
  column?: number;
}

export function DiagnosticItem({ diagnostic, onOpen, className }: { diagnostic: Diagnostic; onOpen?: (d: Diagnostic) => void; className?: string }) {
  const Icon = diagnostic.severity === "error" ? AlertCircle : diagnostic.severity === "warning" ? AlertTriangle : CircleDot;
  const tone = diagnostic.severity === "error" ? "text-red-500" : diagnostic.severity === "warning" ? "text-amber-500" : "text-sky-400";
  return (
    <button
      type="button"
      onClick={() => onOpen?.(diagnostic)}
      className={cn("flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent", className)}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", tone)} aria-label={diagnostic.severity} />
      <span className="min-w-0 flex-1">
        <span className="block">{diagnostic.message}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {diagnostic.file}:{diagnostic.line}{diagnostic.column ? `:${diagnostic.column}` : ""}
        </span>
      </span>
    </button>
  );
}

export function DiagnosticsPanel({
  diagnostics,
  onOpen,
  className,
}: {
  diagnostics: Diagnostic[];
  onOpen?: (d: Diagnostic) => void;
  className?: string;
}) {
  const errors = diagnostics.filter((d) => d.severity === "error").length;
  const warnings = diagnostics.filter((d) => d.severity === "warning").length;
  if (!diagnostics.length) return <EmptyState title="No problems" description="Errors and warnings show up here." className={className} />;
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex items-center gap-2 px-2 pb-1 text-xs">
        <Badge variant="destructive">{errors} {errors === 1 ? "error" : "errors"}</Badge>
        <Badge variant="outline">{warnings} {warnings === 1 ? "warning" : "warnings"}</Badge>
      </div>
      <div className="flex flex-col overflow-auto" role="list" aria-label="Problems">
        {diagnostics.map((d) => (
          <div role="listitem" key={d.id}>
            <DiagnosticItem diagnostic={d} onOpen={onOpen} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----- DebugConsole: enter expressions and see their results ----- */

export interface DebugLine {
  id: string;
  kind: "input" | "output" | "error";
  text: string;
}

export function DebugConsole({
  lines,
  onEvaluate,
  className,
}: {
  lines: DebugLine[];
  onEvaluate: (expression: string) => void;
  className?: string;
}) {
  const [value, setValue] = React.useState("");
  const [history, setHistory] = React.useState<string[]>([]);
  const [cursor, setCursor] = React.useState<number | null>(null);
  const submit = () => {
    const expr = value.trim();
    if (!expr) return;
    onEvaluate(expr);
    setHistory((h) => [...h, expr]);
    setCursor(null);
    setValue("");
  };
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="max-h-56 overflow-auto rounded-lg border bg-card p-2 font-mono text-xs" role="log">
        {lines.map((l) => (
          <div key={l.id} className={cn("whitespace-pre-wrap", l.kind === "input" && "text-sky-400", l.kind === "error" && "text-red-400")}>
            {l.kind === "input" ? `> ${l.text}` : l.text}
          </div>
        ))}
      </div>
      <input
        aria-label="Debug expression"
        placeholder="Evaluate an expression"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "ArrowUp" && history.length) {
            e.preventDefault();
            const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
            setCursor(next);
            setValue(history[next] ?? "");
          }
        }}
        className="h-8 rounded-md border bg-background px-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}

/* ----- BreakpointList: breakpoints you can enable and remove ----- */

export interface Breakpoint {
  id: string;
  file: string;
  line: number;
  enabled: boolean;
  condition?: string;
}

export function BreakpointList({
  breakpoints,
  onToggle,
  onRemove,
  onOpen,
  className,
}: {
  breakpoints: Breakpoint[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onOpen?: (bp: Breakpoint) => void;
  className?: string;
}) {
  if (!breakpoints.length) return <EmptyState title="No breakpoints" description="Click the gutter next to a line to add one." className={className} />;
  return (
    <ul className={cn("flex flex-col", className)} aria-label="Breakpoints">
      {breakpoints.map((bp) => (
        <li key={bp.id} className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-accent">
          <input
            type="checkbox"
            aria-label={`Enable breakpoint at ${bp.file} line ${bp.line}`}
            checked={bp.enabled}
            onChange={() => onToggle(bp.id)}
            className="size-3.5 accent-red-500"
          />
          <button type="button" onClick={() => onOpen?.(bp)} className="min-w-0 flex-1 truncate text-left">
            {bp.file}:{bp.line}
            {bp.condition && <span className="ml-2 text-xs text-muted-foreground">if {bp.condition}</span>}
          </button>
          <IconButton label="Remove breakpoint" icon={<X className="size-3.5" />} size="icon-xs" onClick={() => onRemove(bp.id)} />
        </li>
      ))}
    </ul>
  );
}

/* ----- CallStack: the frames while the program is paused ----- */

export interface StackFrame {
  id: string;
  name: string;
  file: string;
  line: number;
}

export function CallStack({
  frames,
  activeId,
  onSelect,
  className,
}: {
  frames: StackFrame[];
  activeId?: string | null;
  onSelect?: (frame: StackFrame) => void;
  className?: string;
}) {
  if (!frames.length) return <EmptyState title="Not paused" description="The call stack appears when execution stops." className={className} />;
  return (
    <ol className={cn("flex flex-col", className)} aria-label="Call stack">
      {frames.map((f) => (
        <li key={f.id}>
          <button
            type="button"
            onClick={() => onSelect?.(f)}
            aria-current={f.id === activeId}
            className={cn("flex w-full flex-col rounded-md px-2 py-1 text-left text-sm hover:bg-accent", f.id === activeId && "bg-primary/20")}
          >
            <span className="font-mono">{f.name}</span>
            <span className="truncate text-xs text-muted-foreground">{f.file}:{f.line}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/* ----- VariableInspector: the variables in scope, as a JSON tree ----- */

export function VariableInspector({ variables, className }: { variables: Record<string, unknown>; className?: string }) {
  if (!Object.keys(variables).length) return <EmptyState title="No variables" className={className} />;
  return <JSONViewer value={variables} defaultOpenDepth={1} className={className} />;
}

/* ----- WatchExpression: expressions you keep an eye on ----- */

export interface WatchItem {
  id: string;
  expression: string;
  value?: unknown;
  error?: string;
}

export function WatchExpression({
  watches,
  onAdd,
  onRemove,
  className,
}: {
  watches: WatchItem[];
  onAdd: (expression: string) => void;
  onRemove: (id: string) => void;
  className?: string;
}) {
  const [value, setValue] = React.useState("");
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const expr = value.trim();
          if (expr) onAdd(expr);
          setValue("");
        }}
      >
        <input
          aria-label="Watch expression"
          placeholder="Add watch"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button type="submit" size="sm" variant="secondary">Add</Button>
      </form>
      <ul className="flex flex-col divide-y rounded-lg border bg-card text-sm" aria-label="Watches">
        {watches.map((w) => (
          <li key={w.id} className="flex items-center gap-2 px-2 py-1.5">
            <span className="font-mono text-sky-400">{w.expression}</span>
            <span className="flex-1 truncate font-mono text-xs">
              {w.error ? <span className="text-red-400">{w.error}</span> : w.value === undefined ? "—" : JSON.stringify(w.value)}
            </span>
            <IconButton label={`Remove ${w.expression}`} icon={<X className="size-3.5" />} size="icon-xs" onClick={() => onRemove(w.id)} />
          </li>
        ))}
        {watches.length === 0 && <li className="px-2 py-1.5 text-muted-foreground">No watches</li>}
      </ul>
    </div>
  );
}
