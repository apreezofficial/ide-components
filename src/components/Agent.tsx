import * as React from "react";
import { Bot, Check, CheckCircle2, Circle, CircleDot, CircleX, Clock, FileCode2, Folder, Hash, History, Paperclip, Plug, Send, Sparkles, User, Wrench, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IconButton } from "@/components/primitives";
import { ConfirmDialog } from "@/components/Level2";
import { DiffEditor } from "@/components/Viewers";
import { EmptyState } from "@/components/StateViews";
import { cn } from "@/lib/utils";

/* ----- ChatMessage: one message in a conversation ----- */

export interface ChatMessageProps {
  role: "user" | "assistant" | "system";
  children: React.ReactNode;
  /** Shown under the message, such as a timestamp. */
  meta?: string;
  className?: string;
}

export function ChatMessage({ role, children, meta, className }: ChatMessageProps) {
  const isUser = role === "user";
  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse", className)}>
      <div className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", isUser ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
        {isUser ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
      </div>
      <div className={cn("flex max-w-[85%] min-w-0 flex-col gap-1", isUser && "items-end")}>
        <div className={cn("rounded-lg px-3 py-2 text-sm leading-relaxed", isUser ? "bg-primary text-primary-foreground" : "bg-card border")}>{children}</div>
        {meta && <span className="text-[11px] text-muted-foreground">{meta}</span>}
      </div>
    </div>
  );
}

/* ----- CodeBlock: a code snippet from the assistant, with copy and apply ----- */

export function CodeBlock({ code, language, onApply, className }: { code: string; language?: string; onApply?: (code: string) => void; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <div className={cn("overflow-hidden rounded-md border bg-muted/50", className)}>
      <div className="flex items-center gap-2 border-b px-2 py-1 text-xs text-muted-foreground">
        <span className="font-mono">{language ?? "text"}</span>
        <span className="ml-auto flex gap-1">
          <Button size="xs" variant="ghost" onClick={() => { navigator.clipboard?.writeText(code).catch(() => {}); setCopied(true); }}>
            {copied ? "Copied" : "Copy"}
          </Button>
          {onApply && <Button size="xs" variant="ghost" onClick={() => onApply(code)}>Apply</Button>}
        </span>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs">{code}</pre>
    </div>
  );
}

/* ----- ChatComposer: prompt box with attachments and send ----- */

export interface ChatComposerProps {
  onSend: (text: string, attachments: string[]) => void;
  attachments?: string[];
  onRemoveAttachment?: (item: string) => void;
  onAttach?: () => void;
  disabled?: boolean;
  placeholder?: string;
  /** Left slot, such as a ModelSelector. */
  footer?: React.ReactNode;
  className?: string;
}

/** Enter sends, Shift+Enter adds a new line. Attachments show as removable chips. */
export function ChatComposer({ onSend, attachments = [], onRemoveAttachment, onAttach, disabled, placeholder = "Ask for a change…", footer, className }: ChatComposerProps) {
  const [text, setText] = React.useState("");
  const can = !disabled && text.trim().length > 0;
  const send = () => {
    if (!can) return;
    onSend(text.trim(), attachments);
    setText("");
  };
  return (
    <div className={cn("flex flex-col gap-2 rounded-lg border bg-card p-2", className)}>
      {attachments.length > 0 && (
        <ul className="flex flex-wrap gap-1" aria-label="Attached context">
          {attachments.map((a) => (
            <li key={a}>
              <Badge variant="secondary" className="gap-1 font-mono">
                {a}
                {onRemoveAttachment && (
                  <button type="button" aria-label={`Remove ${a}`} onClick={() => onRemoveAttachment(a)}>
                    <X className="size-3" />
                  </button>
                )}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <Textarea
        aria-label="Message"
        value={text}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        className="min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
      />
      <div className="flex items-center gap-2">
        {onAttach && <IconButton label="Attach context" icon={<Paperclip className="size-4" />} size="icon-sm" onClick={onAttach} />}
        <div className="min-w-0 flex-1">{footer}</div>
        <IconButton label="Send" icon={<Send className="size-4" />} size="icon-sm" variant="default" disabled={!can} onClick={send} />
      </div>
    </div>
  );
}

/* ----- ModelSelector: choose the model and its settings ----- */

export interface AiModel {
  id: string;
  name: string;
  /** Maximum context in tokens. */
  contextWindow: number;
}

export function ModelSelector({ models, value, onValueChange, className }: { models: AiModel[]; value: string; onValueChange: (id: string) => void; className?: string }) {
  return (
    <Select value={value} onValueChange={(v) => v && onValueChange(v)}>
      <SelectTrigger size="sm" aria-label="Model" className={cn("h-7 max-w-48 text-xs", className)}>
        <Sparkles className="size-3.5" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {models.map((m) => (
          <SelectItem key={m.id} value={m.id}>
            {m.name} <span className="text-muted-foreground">· {Math.round(m.contextWindow / 1000)}k</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/* ----- ContextPicker: attach files, folders and symbols ----- */

export interface ContextItem {
  id: string;
  label: string;
  kind: "file" | "folder" | "symbol";
}

export function ContextPicker({ items, onPick, className }: { items: ContextItem[]; onPick: (item: ContextItem) => void; className?: string }) {
  const [query, setQuery] = React.useState("");
  const shown = items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase())).slice(0, 12);
  const Icon = { file: FileCode2, folder: Folder, symbol: Hash } as const;
  return (
    <div className={cn("flex flex-col gap-1 rounded-lg border bg-popover p-1 text-sm shadow-md", className)}>
      <input
        aria-label="Search context"
        placeholder="Add file, folder or symbol"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="h-7 rounded-md bg-transparent px-2 text-sm outline-none"
      />
      <ul role="listbox" aria-label="Context items" className="flex flex-col">
        {shown.map((i) => {
          const I = Icon[i.kind];
          return (
            <li key={i.id}>
              <button type="button" role="option" aria-selected={false} onClick={() => onPick(i)} className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left hover:bg-accent">
                <I className="size-3.5 text-muted-foreground" aria-hidden />
                <span className="truncate font-mono text-xs">{i.label}</span>
                <span className="ml-auto text-[10px] text-muted-foreground uppercase">{i.kind}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ----- InlineDiff and ChangeReview: review proposed edits, accept or reject per file ----- */

export interface ProposedChange {
  id: string;
  file: string;
  original: string;
  modified: string;
  status?: "pending" | "accepted" | "rejected";
}

export function InlineDiff({ original, modified, className }: { original: string; modified: string; className?: string }) {
  return <DiffEditor original={original} modified={modified} className={className} />;
}

export function ChangeReview({ changes, onDecide, className }: { changes: ProposedChange[]; onDecide: (id: string, status: "accepted" | "rejected") => void; className?: string }) {
  if (!changes.length) return <EmptyState title="No proposed changes" className={className} />;
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {changes.map((c) => (
        <div key={c.id} className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm">
            <FileCode2 className="size-4 text-muted-foreground" aria-hidden />
            <span className="font-mono">{c.file}</span>
            <Badge variant={c.status === "accepted" ? "secondary" : c.status === "rejected" ? "destructive" : "outline"} className="ml-auto">
              {c.status ?? "pending"}
            </Badge>
          </div>
          <InlineDiff original={c.original} modified={c.modified} />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => onDecide(c.id, "accepted")}><Check className="size-3.5" /> Accept</Button>
            <Button size="sm" variant="outline" onClick={() => onDecide(c.id, "rejected")}><X className="size-3.5" /> Reject</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ----- AgentTaskList and AgentTimeline: what the agent is doing ----- */

export interface AgentTask {
  id: string;
  label: string;
  status: "queued" | "running" | "done" | "failed";
}

const TASK_ICON = { queued: Circle, running: CircleDot, done: CheckCircle2, failed: CircleX } as const;

export function AgentTaskList({ tasks, className }: { tasks: AgentTask[]; className?: string }) {
  const done = tasks.filter((t) => t.status === "done").length;
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-1">
        <div className="flex justify-between text-xs text-muted-foreground"><span>Progress</span><span className="tabular-nums">{done}/{tasks.length}</span></div>
        <Progress value={tasks.length ? (done / tasks.length) * 100 : 0}>
          <ProgressTrack><ProgressIndicator /></ProgressTrack>
        </Progress>
      </div>
      <ul className="flex flex-col gap-1" aria-label="Agent tasks">
        {tasks.map((t) => {
          const I = TASK_ICON[t.status];
          return (
            <li key={t.id} className="flex items-center gap-2 text-sm">
              <I aria-label={t.status} className={cn("size-4 shrink-0", t.status === "done" && "text-emerald-500", t.status === "failed" && "text-red-500", t.status === "running" && "animate-pulse text-sky-400", t.status === "queued" && "text-muted-foreground")} />
              <span className={cn(t.status === "done" && "text-muted-foreground line-through")}>{t.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface TimelineEvent {
  id: string;
  time: string;
  label: string;
  detail?: string;
}

export function AgentTimeline({ events, className }: { events: TimelineEvent[]; className?: string }) {
  return (
    <ol className={cn("relative flex flex-col gap-3 border-l pl-4", className)} aria-label="Agent activity">
      {events.map((e) => (
        <li key={e.id} className="relative">
          <span className="absolute -left-[21px] top-1 size-2.5 rounded-full border bg-primary" aria-hidden />
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Clock className="size-3" />{e.time}</div>
          <div className="text-sm">{e.label}</div>
          {e.detail && <div className="text-xs text-muted-foreground">{e.detail}</div>}
        </li>
      ))}
    </ol>
  );
}

/* ----- ToolCallCard: a tool the agent ran, with its input and output ----- */

export interface ToolCallCardProps {
  name: string;
  input: string;
  output?: string;
  status: "running" | "ok" | "error";
  className?: string;
}

export function ToolCallCard({ name, input, output, status, className }: ToolCallCardProps) {
  return (
    <details className={cn("overflow-hidden rounded-lg border bg-card text-sm", className)} open={status === "error"}>
      <summary className="flex cursor-pointer items-center gap-2 px-3 py-2">
        <Wrench className="size-3.5 text-muted-foreground" aria-hidden />
        <span className="font-mono text-xs">{name}</span>
        <Badge variant={status === "error" ? "destructive" : "outline"} className="ml-auto">{status}</Badge>
      </summary>
      <div className="flex flex-col gap-2 border-t p-3 font-mono text-xs">
        <div><span className="text-muted-foreground">input</span><pre className="whitespace-pre-wrap">{input}</pre></div>
        {output !== undefined && <div><span className="text-muted-foreground">output</span><pre className="whitespace-pre-wrap">{output}</pre></div>}
      </div>
    </details>
  );
}

/* ----- PermissionDialog: approve or deny a sensitive operation ----- */

export interface PermissionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: string;
  target: string;
  onAllow: () => void;
  onDeny: () => void;
}

/** Asks before the agent runs something sensitive, such as a shell command or a delete. */
export function PermissionDialog({ open, onOpenChange, action, target, onAllow, onDeny }: PermissionDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Allow the agent to ${action}?`}
      description={`Target: ${target}. The agent will not run this unless you allow it.`}
      confirmLabel="Allow"
      cancelLabel="Deny"
      destructive={false}
      onConfirm={onAllow}
    />
  );
}

/* ----- TokenUsageIndicator: how much of the context window is used ----- */

export function TokenUsageIndicator({ used, limit, className }: { used: number; limit: number; className?: string }) {
  const pct = Math.min(100, (used / limit) * 100);
  const tone = pct > 90 ? "bg-red-500" : pct > 70 ? "bg-amber-400" : "bg-primary";
  return (
    <div className={cn("flex items-center gap-2 text-xs text-muted-foreground", className)} title={`${used} of ${limit} tokens`}>
      <div role="meter" aria-label="Context used" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full", tone)} style={{ width: `${pct}%` }} />
      </div>
      <span className="tabular-nums">{Math.round(pct)}%</span>
    </div>
  );
}

/* ----- ConversationHistory and CheckpointManager ----- */

export interface Conversation {
  id: string;
  title: string;
  updated: string;
}

export function ConversationHistory({ conversations, activeId, onOpen, className }: { conversations: Conversation[]; activeId?: string | null; onOpen: (c: Conversation) => void; className?: string }) {
  return (
    <ul className={cn("flex flex-col", className)} aria-label="Conversations">
      {conversations.map((c) => (
        <li key={c.id}>
          <button type="button" onClick={() => onOpen(c)} aria-current={c.id === activeId} className={cn("flex w-full flex-col rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent", c.id === activeId && "bg-primary/20")}>
            <span className="flex items-center gap-2"><History className="size-3.5 text-muted-foreground" aria-hidden /><span className="truncate">{c.title}</span></span>
            <span className="pl-5 text-xs text-muted-foreground">{c.updated}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export interface Checkpoint {
  id: string;
  label: string;
  time: string;
}

export function CheckpointManager({ checkpoints, onRestore, className }: { checkpoints: Checkpoint[]; onRestore: (c: Checkpoint) => void; className?: string }) {
  if (!checkpoints.length) return <EmptyState title="No checkpoints" description="The agent saves one before each change." className={className} />;
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card", className)} aria-label="Checkpoints">
      {checkpoints.map((c) => (
        <li key={c.id} className="flex items-center gap-2 px-3 py-2 text-sm">
          <div className="min-w-0 flex-1"><div className="truncate">{c.label}</div><div className="text-xs text-muted-foreground">{c.time}</div></div>
          <Button size="sm" variant="outline" onClick={() => onRestore(c)}>Restore</Button>
        </li>
      ))}
    </ul>
  );
}

/* ----- MCPServerManager: connect and disable MCP servers ----- */

export interface McpServer {
  id: string;
  name: string;
  transport: "stdio" | "http";
  enabled: boolean;
  tools: number;
}

export function MCPServerManager({ servers, onToggle, className }: { servers: McpServer[]; onToggle: (id: string, enabled: boolean) => void; className?: string }) {
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card", className)} aria-label="MCP servers">
      {servers.map((s) => (
        <li key={s.id} className="flex items-center gap-3 px-3 py-2 text-sm">
          <Plug className="size-4 text-muted-foreground" aria-hidden />
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{s.name}</div>
            <div className="text-xs text-muted-foreground">{s.transport} · {s.tools} tools</div>
          </div>
          <Switch checked={s.enabled} onCheckedChange={(v: boolean) => onToggle(s.id, v)} aria-label={`Enable ${s.name}`} />
        </li>
      ))}
    </ul>
  );
}

