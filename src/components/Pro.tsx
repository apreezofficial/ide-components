import * as React from "react";
import { Circle, CircleCheck, CircleX, Globe, Play, Power, RefreshCw, Search, Square, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ColorPicker } from "@/components/ColorPicker";
import { ShortcutRecorder } from "@/components/ShortcutRecorder";
import { DataTable, type DataColumn } from "@/components/DataTable";
import { TreeView, type TreeNode } from "@/components/TreeView";
import { JSONViewer } from "@/components/Viewers";
import { IconButton } from "@/components/primitives";
import { EmptyState } from "@/components/StateViews";
import { cn } from "@/lib/utils";

/* ----- Extensions: cards, the installed list and the marketplace ----- */

export interface Extension {
  id: string;
  name: string;
  publisher: string;
  description: string;
  installs?: number;
  installed?: boolean;
  enabled?: boolean;
}

export function ExtensionCard({ ext, onInstall, className }: { ext: Extension; onInstall?: (e: Extension) => void; className?: string }) {
  return (
    <article className={cn("flex flex-col gap-2 rounded-lg border bg-card p-3", className)}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-semibold">{ext.name}</h4>
          <p className="truncate text-xs text-muted-foreground">{ext.publisher}{ext.installs ? ` · ${ext.installs.toLocaleString()} installs` : ""}</p>
        </div>
        {ext.installed ? (
          <Badge variant="secondary">Installed</Badge>
        ) : (
          <Button size="sm" onClick={() => onInstall?.(ext)}>Install</Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{ext.description}</p>
    </article>
  );
}

export function ExtensionManager({ extensions, onToggle, className }: { extensions: Extension[]; onToggle: (e: Extension, enabled: boolean) => void; className?: string }) {
  const installed = extensions.filter((e) => e.installed);
  if (!installed.length) return <EmptyState title="No extensions installed" className={className} />;
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card", className)} aria-label="Installed extensions">
      {installed.map((e) => (
        <li key={e.id} className="flex items-center gap-3 px-3 py-2 text-sm">
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{e.name}</div>
            <div className="truncate text-xs text-muted-foreground">{e.publisher}</div>
          </div>
          <Switch checked={!!e.enabled} onCheckedChange={(v: boolean) => onToggle(e, v)} aria-label={`Enable ${e.name}`} />
        </li>
      ))}
    </ul>
  );
}

export function ExtensionMarketplace({ extensions, onInstall, className }: { extensions: Extension[]; onInstall: (e: Extension) => void; className?: string }) {
  const [query, setQuery] = React.useState("");
  const q = query.toLowerCase();
  const shown = extensions.filter((e) => `${e.name} ${e.publisher} ${e.description}`.toLowerCase().includes(q));
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="relative">
        <Search className="absolute top-2 left-2 size-4 text-muted-foreground" aria-hidden />
        <Input aria-label="Search extensions" placeholder="Search extensions" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-8" />
      </div>
      {shown.length === 0 ? (
        <EmptyState title="No extensions match" />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-3">
          {shown.map((e) => (
            <ExtensionCard key={e.id} ext={e} onInstall={onInstall} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ----- SettingsEditor: a searchable list of settings ----- */

export interface SettingDef {
  id: string;
  label: string;
  description?: string;
  type: "boolean" | "number" | "choice";
  value: string | number | boolean;
  choices?: string[];
}

export function SettingsEditor({ settings, onChange, className }: { settings: SettingDef[]; onChange: (id: string, value: string | number | boolean) => void; className?: string }) {
  const [query, setQuery] = React.useState("");
  const shown = settings.filter((s) => `${s.label} ${s.description ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <Input aria-label="Search settings" placeholder="Search settings" value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul className="flex flex-col divide-y rounded-lg border bg-card">
        {shown.map((s) => (
          <li key={s.id} className="flex items-center gap-4 px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{s.label}</div>
              {s.description && <div className="text-xs text-muted-foreground">{s.description}</div>}
            </div>
            {s.type === "boolean" && <Switch checked={!!s.value} onCheckedChange={(v: boolean) => onChange(s.id, v)} aria-label={s.label} />}
            {s.type === "number" && (
              <Input type="number" aria-label={s.label} value={String(s.value)} onChange={(e) => onChange(s.id, Number(e.target.value))} className="h-8 w-24" />
            )}
            {s.type === "choice" && (
              <Select value={String(s.value)} onValueChange={(v) => v && onChange(s.id, v)}>
                <SelectTrigger aria-label={s.label} className="h-8 w-40"><SelectValue /></SelectTrigger>
                <SelectContent>{s.choices?.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            )}
          </li>
        ))}
        {shown.length === 0 && <li className="px-3 py-2 text-sm text-muted-foreground">No settings match</li>}
      </ul>
    </div>
  );
}

/* ----- ThemeEditor: edit the color tokens and see a preview ----- */

export interface ThemeTokens {
  background: string;
  foreground: string;
  accent: string;
  muted: string;
}

export function ThemeEditor({ tokens, onChange, className }: { tokens: ThemeTokens; onChange: (t: ThemeTokens) => void; className?: string }) {
  const set = (k: keyof ThemeTokens) => (v: string) => onChange({ ...tokens, [k]: v });
  return (
    <div className={cn("grid gap-4 sm:grid-cols-[1fr_1fr]", className)}>
      <div className="grid gap-3">
        <ColorPicker label="Background" value={tokens.background} onValueChange={set("background")} />
        <ColorPicker label="Text" value={tokens.foreground} onValueChange={set("foreground")} />
        <ColorPicker label="Accent" value={tokens.accent} onValueChange={set("accent")} />
        <ColorPicker label="Muted" value={tokens.muted} onValueChange={set("muted")} />
      </div>
      <div className="flex flex-col gap-2 rounded-lg border p-3 text-sm" style={{ background: tokens.background, color: tokens.foreground }} aria-label="Theme preview">
        <div className="font-semibold">Preview</div>
        <div className="rounded-md px-2 py-1" style={{ background: tokens.muted }}>Muted row</div>
        <div className="rounded-md px-2 py-1 text-white" style={{ background: tokens.accent }}>Accent button</div>
      </div>
    </div>
  );
}

/* ----- KeybindingEditor: each command and its shortcut ----- */

export interface Keybinding {
  id: string;
  command: string;
  shortcut: string | null;
}

export function KeybindingEditor({ bindings, onChange, className }: { bindings: Keybinding[]; onChange: (id: string, shortcut: string | null) => void; className?: string }) {
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card px-3", className)} aria-label="Keybindings">
      {bindings.map((b) => (
        <li key={b.id} className="py-2">
          <ShortcutRecorder label={b.command} value={b.shortcut} onValueChange={(s) => onChange(b.id, s)} />
        </li>
      ))}
    </ul>
  );
}

/* ----- APIClient and ResponseViewer ----- */

export interface ApiResponse {
  status: number;
  timeMs: number;
  body: unknown;
}

export function ResponseViewer({ response, className }: { response: ApiResponse | null; className?: string }) {
  if (!response) return <EmptyState title="No response yet" description="Send a request to see its response." className={className} />;
  const ok = response.status >= 200 && response.status < 300;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-2 text-sm">
        <Badge variant={ok ? "secondary" : "destructive"}>{response.status}</Badge>
        <span className="text-xs text-muted-foreground tabular-nums">{response.timeMs} ms</span>
      </div>
      <JSONViewer value={response.body} />
    </div>
  );
}

export function APIClient({ onSend, className }: { onSend: (req: { method: string; url: string; body: string }) => Promise<ApiResponse>; className?: string }) {
  const [method, setMethod] = React.useState("GET");
  const [url, setUrl] = React.useState("https://api.example.com/items");
  const [body, setBody] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [response, setResponse] = React.useState<ApiResponse | null>(null);
  const send = async () => {
    setBusy(true);
    try {
      setResponse(await onSend({ method, url, body }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <form className="flex gap-2" onSubmit={(e) => (e.preventDefault(), send())}>
        <Select value={method} onValueChange={(v) => v && setMethod(v)}>
          <SelectTrigger aria-label="HTTP method" className="h-8 w-28"><SelectValue /></SelectTrigger>
          <SelectContent>{["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
        </Select>
        <Input aria-label="Request URL" value={url} onChange={(e) => setUrl(e.target.value)} className="h-8 font-mono" />
        <Button type="submit" size="sm" disabled={busy}>{busy ? "Sending…" : "Send"}</Button>
      </form>
      {method !== "GET" && (
        <textarea aria-label="Request body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="{ }" className="min-h-20 rounded-md border bg-background p-2 font-mono text-xs" />
      )}
      <ResponseViewer response={response} />
    </div>
  );
}

/* ----- EnvironmentManager: variables per environment ----- */

export interface EnvVar {
  key: string;
  value: string;
  secret?: boolean;
}

export function EnvironmentManager({ vars, onChange, className }: { vars: EnvVar[]; onChange: (vars: EnvVar[]) => void; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <DataTable<EnvVar & { index: number }>
        label="Environment variables"
        rowKey={(r) => String(r.index)}
        rows={vars.map((v, index) => ({ ...v, index }))}
        columns={[
          { id: "key", header: "Name", accessor: (r) => r.key, render: (r) => <code className="font-mono text-xs">{r.key}</code> },
          { id: "value", header: "Value", accessor: (r) => r.value, render: (r) => <span className="font-mono text-xs">{r.secret ? "••••••" : r.value}</span> },
        ] as DataColumn<EnvVar & { index: number }>[]}
      />
      <Button size="sm" variant="outline" className="self-start" onClick={() => onChange([...vars, { key: "NEW_VAR", value: "" }])}>Add variable</Button>
    </div>
  );
}

/* ----- PortManager: ports the app is listening on ----- */

export interface Port {
  port: number;
  process: string;
  listening: boolean;
}

export function PortManager({ ports, onToggle, className }: { ports: Port[]; onToggle?: (p: Port) => void; className?: string }) {
  if (!ports.length) return <EmptyState title="No open ports" className={className} />;
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card", className)} aria-label="Ports">
      {ports.map((p) => (
        <li key={p.port} className="flex items-center gap-3 px-3 py-2 text-sm">
          <Circle className={cn("size-2.5 fill-current", p.listening ? "text-emerald-500" : "text-muted-foreground")} aria-label={p.listening ? "listening" : "closed"} />
          <span className="w-16 font-mono tabular-nums">{p.port}</span>
          <span className="flex-1 truncate text-muted-foreground">{p.process}</span>
          {onToggle && <IconButton label={p.listening ? `Stop port ${p.port}` : `Start port ${p.port}`} icon={p.listening ? <Square className="size-3.5" /> : <Play className="size-3.5" />} size="icon-sm" onClick={() => onToggle(p)} />}
        </li>
      ))}
    </ul>
  );
}

/* ----- PerformanceMonitor: CPU and memory over time ----- */

export function PerformanceMonitor({ cpu, memory, history, className }: { cpu: number; memory: number; history: number[]; className?: string }) {
  const max = Math.max(100, ...history);
  const points = history.map((v, i) => `${(i / Math.max(1, history.length - 1)) * 100},${100 - (v / max) * 100}`).join(" ");
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg border bg-card p-3"><div className="text-xs text-muted-foreground">CPU</div><div className="text-xl font-semibold tabular-nums">{cpu}%</div></div>
        <div className="rounded-lg border bg-card p-3"><div className="text-xs text-muted-foreground">Memory</div><div className="text-xl font-semibold tabular-nums">{memory} MB</div></div>
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-24 w-full rounded-lg border bg-card" role="img" aria-label="CPU history">
        <polyline points={points} fill="none" stroke="var(--primary)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/* ----- TestExplorer and TestResultViewer ----- */

export interface TestNode {
  id: string;
  name: string;
  status?: "passed" | "failed" | "skipped" | "pending";
  children?: TestNode[];
}

const TEST_TONE = { passed: "text-emerald-500", failed: "text-red-500", skipped: "text-muted-foreground", pending: "text-sky-400" } as const;

export function TestExplorer({ tests, onSelect, onRun, className }: { tests: TestNode[]; onSelect?: (t: TestNode) => void; onRun?: () => void; className?: string }) {
  const toNodes = (list: TestNode[]): TreeNode[] =>
    list.map((t) => ({
      id: t.id,
      label: t.name,
      icon: t.status === "passed" ? <CircleCheck className={cn("size-3.5", TEST_TONE.passed)} aria-label="passed" /> : t.status === "failed" ? <CircleX className={cn("size-3.5", TEST_TONE.failed)} aria-label="failed" /> : <Circle className={cn("size-3.5", TEST_TONE.skipped)} aria-label={t.status ?? "not run"} />,
      children: t.children ? toNodes(t.children) : undefined,
    }));
  const byId = new Map<string, TestNode>();
  const index = (list: TestNode[]) => list.forEach((t) => (byId.set(t.id, t), t.children && index(t.children)));
  index(tests);
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex justify-end"><Button size="sm" variant="outline" onClick={onRun}><RefreshCw className="size-3.5" /> Run tests</Button></div>
      <TreeView label="Tests" nodes={toNodes(tests)} defaultExpandedIds={tests.map((t) => t.id)} onSelect={(n) => { const t = byId.get(n.id); if (t) onSelect?.(t); }} />
    </div>
  );
}

export function TestResultViewer({ passed, failed, skipped, duration, failures = [], className }: { passed: number; failed: number; skipped: number; duration: string; failures?: { name: string; message: string }[]; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant="secondary">{passed} passed</Badge>
        <Badge variant={failed ? "destructive" : "outline"}>{failed} failed</Badge>
        <Badge variant="outline">{skipped} skipped</Badge>
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">{duration}</span>
      </div>
      {failures.map((f) => (
        <div key={f.name} className="rounded-lg border border-red-500/40 bg-red-500/5 p-3 text-xs">
          <div className="font-medium">{f.name}</div>
          <pre className="mt-1 whitespace-pre-wrap font-mono text-muted-foreground">{f.message}</pre>
        </div>
      ))}
    </div>
  );
}

/* ----- RemoteConnection, CollaborationPanel and RemoteCursor ----- */

export interface RemoteHost {
  id: string;
  name: string;
  address: string;
  status: "connected" | "connecting" | "offline";
}

export function RemoteConnection({ hosts, onConnect, onDisconnect, className }: { hosts: RemoteHost[]; onConnect: (h: RemoteHost) => void; onDisconnect: (h: RemoteHost) => void; className?: string }) {
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card", className)} aria-label="Remote hosts">
      {hosts.map((h) => (
        <li key={h.id} className="flex items-center gap-3 px-3 py-2 text-sm">
          <Globe className="size-4 text-muted-foreground" aria-hidden />
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{h.name}</div>
            <div className="truncate font-mono text-xs text-muted-foreground">{h.address}</div>
          </div>
          <Badge variant={h.status === "connected" ? "secondary" : "outline"}>{h.status}</Badge>
          {h.status === "connected" ? (
            <Button size="sm" variant="outline" onClick={() => onDisconnect(h)}><Power className="size-3.5" /> Disconnect</Button>
          ) : (
            <Button size="sm" onClick={() => onConnect(h)} disabled={h.status === "connecting"}>Connect</Button>
          )}
        </li>
      ))}
    </ul>
  );
}

export interface Collaborator {
  id: string;
  name: string;
  color: string;
  file?: string;
  line?: number;
}

export function CollaborationPanel({ people, className }: { people: Collaborator[]; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="size-3.5" aria-hidden /> {people.length} here</div>
      <ul className="flex flex-col gap-1">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-2 text-sm">
            <span className="flex size-6 items-center justify-center rounded-full text-[10px] font-semibold text-white" style={{ background: p.color }} aria-hidden>{p.name[0]}</span>
            <span className="flex-1 truncate">{p.name}</span>
            {p.file && <span className="truncate font-mono text-xs text-muted-foreground">{p.file}:{p.line ?? 1}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A collaborator's caret, placed over the editor. */
export function RemoteCursor({ name, color, top, left, className }: { name: string; color: string; top: number; left: number; className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute z-10", className)} style={{ top, left }}>
      <div className="h-4 w-0.5" style={{ background: color }} />
      <span className="ml-1 rounded px-1 text-[10px] text-white" style={{ background: color }}>{name}</span>
    </div>
  );
}

/* ----- DatabaseExplorer, SQLQueryEditor and DockerExplorer ----- */

export interface DbTable {
  name: string;
  columns: string[];
}

export function DatabaseExplorer({ tables, onOpen, className }: { tables: DbTable[]; onOpen?: (t: DbTable) => void; className?: string }) {
  const nodes: TreeNode[] = tables.map((t) => ({ id: t.name, label: t.name, children: t.columns.map((c) => ({ id: `${t.name}.${c}`, label: c })) }));
  return <TreeView label="Database" nodes={nodes} onSelect={(n) => { const t = tables.find((x) => x.name === n.id); if (t) onOpen?.(t); }} className={className} />;
}

export function SQLQueryEditor({ onRun, className }: { onRun: (sql: string) => { columns: string[]; rows: Record<string, unknown>[] }; className?: string }) {
  const [sql, setSql] = React.useState("SELECT * FROM users LIMIT 5;");
  const [result, setResult] = React.useState<{ columns: string[]; rows: Record<string, unknown>[] } | null>(null);
  const cols: DataColumn<Record<string, unknown>>[] = (result?.columns ?? []).map((c) => ({ id: c, header: c, accessor: (r) => String(r[c] ?? "") }));
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <textarea aria-label="SQL query" value={sql} onChange={(e) => setSql(e.target.value)} onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") setResult(onRun(sql)); }} className="min-h-20 rounded-md border bg-background p-2 font-mono text-xs" />
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={() => setResult(onRun(sql))}><Play className="size-3.5" /> Run</Button>
        <span className="text-xs text-muted-foreground">Ctrl+Enter also runs</span>
      </div>
      {result && <DataTable label="Query result" columns={cols} rows={result.rows} rowKey={(r) => JSON.stringify(r)} emptyMessage="No rows returned" />}
    </div>
  );
}

export interface Container {
  id: string;
  name: string;
  image: string;
  state: "running" | "stopped";
}

export function DockerExplorer({ containers, onToggle, className }: { containers: Container[]; onToggle: (c: Container) => void; className?: string }) {
  if (!containers.length) return <EmptyState title="No containers" className={className} />;
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border bg-card", className)} aria-label="Containers">
      {containers.map((c) => (
        <li key={c.id} className="flex items-center gap-3 px-3 py-2 text-sm">
          <Circle className={cn("size-2.5 fill-current", c.state === "running" ? "text-emerald-500" : "text-muted-foreground")} aria-label={c.state} />
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{c.name}</div>
            <div className="truncate font-mono text-xs text-muted-foreground">{c.image}</div>
          </div>
          <IconButton label={c.state === "running" ? `Stop ${c.name}` : `Start ${c.name}`} icon={c.state === "running" ? <Square className="size-3.5" /> : <Play className="size-3.5" />} size="icon-sm" onClick={() => onToggle(c)} />
        </li>
      ))}
    </ul>
  );
}

/* ----- BrowserPreview: an embedded page with a URL bar ----- */

export function BrowserPreview({ initialUrl, className }: { initialUrl: string; className?: string }) {
  const [url, setUrl] = React.useState(initialUrl);
  const [draft, setDraft] = React.useState(initialUrl);
  return (
    <div className={cn("flex h-full min-h-64 flex-col overflow-hidden rounded-lg border bg-card", className)}>
      <form className="flex items-center gap-2 border-b p-2" onSubmit={(e) => { e.preventDefault(); setUrl(draft); }}>
        <IconButton label="Reload" icon={<RefreshCw className="size-3.5" />} size="icon-sm" onClick={() => setUrl((u) => u)} />
        <Input aria-label="Preview address" value={draft} onChange={(e) => setDraft(e.target.value)} className="h-7 font-mono text-xs" />
      </form>
      <iframe title="Browser preview" src={url} sandbox="allow-scripts allow-forms allow-same-origin" className="min-h-0 flex-1 bg-white" />
    </div>
  );
}
