import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/* ----- ImagePreview: show an image with its size and a zoom control ----- */

export interface ImagePreviewProps {
  src: string;
  alt: string;
  className?: string;
}

export function ImagePreview({ src, alt, className }: ImagePreviewProps) {
  const [zoom, setZoom] = React.useState(1);
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null);
  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="flex items-center gap-2 border-b px-2 py-1 text-xs text-muted-foreground">
        <span className="tabular-nums">{size ? `${size.w} × ${size.h}` : "Loading…"}</span>
        <span className="flex-1" />
        <button type="button" className="rounded px-1.5 hover:bg-accent" onClick={() => setZoom((z) => Math.max(0.25, z / 1.25))} aria-label="Zoom out">−</button>
        <span className="w-12 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
        <button type="button" className="rounded px-1.5 hover:bg-accent" onClick={() => setZoom((z) => Math.min(8, z * 1.25))} aria-label="Zoom in">+</button>
        <button type="button" className="rounded px-1.5 hover:bg-accent" onClick={() => setZoom(1)}>Reset</button>
      </div>
      <div className="flex flex-1 items-start justify-center overflow-auto bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] p-4">
        <img
          src={src}
          alt={alt}
          onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          style={{ width: size ? size.w * zoom : undefined, maxWidth: "none" }}
        />
      </div>
    </div>
  );
}

/* ----- JSONViewer: collapsible JSON ----- */

export interface JSONViewerProps {
  value: unknown;
  /** Open levels by default. Default 2. */
  defaultOpenDepth?: number;
  className?: string;
}

function JsonNode({ name, value, depth, openDepth }: { name?: string; value: unknown; depth: number; openDepth: number }) {
  const [open, setOpen] = React.useState(depth < openDepth);
  const isObj = value !== null && typeof value === "object";
  const label = name !== undefined && <span className="text-sky-400">{name}: </span>;
  if (!isObj) {
    const tone = typeof value === "string" ? "text-emerald-400" : typeof value === "number" ? "text-amber-400" : typeof value === "boolean" ? "text-purple-400" : "text-muted-foreground";
    return (
      <div className="pl-4 font-mono text-xs">
        {label}
        <span className={tone}>{value === null ? "null" : typeof value === "string" ? JSON.stringify(value) : String(value)}</span>
      </div>
    );
  }
  const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v] as const) : Object.entries(value as Record<string, unknown>);
  const [open0, close0] = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  return (
    <div className="font-mono text-xs">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-1 hover:text-foreground">
        <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} aria-hidden />
        {label}
        <span className="text-muted-foreground">
          {open ? open0 : `${open0} ${entries.length} ${entries.length === 1 ? "item" : "items"} ${close0}`}
        </span>
      </button>
      {open && (
        <div className="pl-4">
          {entries.map(([k, v]) => (
            <JsonNode key={k} name={Array.isArray(value) ? undefined : k} value={v} depth={depth + 1} openDepth={openDepth} />
          ))}
          <div className="text-muted-foreground">{close0}</div>
        </div>
      )}
    </div>
  );
}

export function JSONViewer({ value, defaultOpenDepth = 2, className }: JSONViewerProps) {
  return (
    <div className={cn("overflow-auto rounded-lg border bg-card p-2", className)}>
      <JsonNode value={value} depth={0} openDepth={defaultOpenDepth} />
    </div>
  );
}

/* ----- HexViewer: offset, hex bytes and ASCII ----- */

export interface HexViewerProps {
  bytes: Uint8Array;
  /** Bytes per row. Default 16. */
  width?: number;
  className?: string;
}

export function HexViewer({ bytes, width = 16, className }: HexViewerProps) {
  const rows: React.ReactNode[] = [];
  for (let off = 0; off < bytes.length; off += width) {
    const chunk = bytes.subarray(off, off + width);
    const hex = Array.from(chunk, (b) => b.toString(16).padStart(2, "0")).join(" ");
    const ascii = Array.from(chunk, (b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
    rows.push(
      <div key={off} className="flex w-max min-w-full gap-4 whitespace-pre">
        <span className="text-muted-foreground">{off.toString(16).padStart(8, "0")}</span>
        <span className="shrink-0">{hex.padEnd(width * 3 - 1, " ")}</span>
        <span className="shrink-0 text-[var(--syntax-string)]">{ascii}</span>
      </div>,
    );
  }
  return <div className={cn("overflow-auto rounded-lg border bg-card p-2 font-mono text-xs", className)}>{rows}</div>;
}

/* ----- MarkdownPreview: headings, lists, code, emphasis and links. Text is escaped, never HTML. ----- */

function inline(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("`")) out.push(<code key={k++} className="rounded bg-muted px-1 font-mono text-[12px]">{tok.slice(1, -1)}</code>);
    else if (tok.startsWith("**")) out.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("*")) out.push(<em key={k++}>{tok.slice(1, -1)}</em>);
    else {
      const [, label, href] = /\[([^\]]+)\]\(([^)\s]+)\)/.exec(tok)!;
      const safe = /^(https?:|mailto:|#|\/)/i.test(href);
      out.push(
        safe ? (
          <a key={k++} href={href} className="text-primary underline underline-offset-2" target="_blank" rel="noreferrer">{label}</a>
        ) : (
          <span key={k++}>{label}</span>
        ),
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function MarkdownPreview({ source, className }: { source: string; className?: string }) {
  const lines = source.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.startsWith("```")) code.push(lines[i++]!);
      i++;
      blocks.push(<pre key={key++} className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs">{code.join("\n")}</pre>);
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      const Tag = (["h1", "h2", "h3"] as const)[h[1]!.length - 1]!;
      const cls = ["text-2xl font-bold", "text-xl font-semibold", "text-base font-semibold"][h[1]!.length - 1];
      blocks.push(<Tag key={key++} className={cn("mt-4 mb-2", cls)}>{inline(h[2]!)}</Tag>);
      i++;
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i]!)) items.push(lines[i++]!.replace(/^[-*]\s+/, ""));
      blocks.push(
        <ul key={key++} className="my-2 list-disc pl-5">
          {items.map((t, j) => <li key={j}>{inline(t)}</li>)}
        </ul>,
      );
      continue;
    }
    if (line.trim() === "") {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i]!.trim() !== "" && !/^(#{1,3}\s|[-*]\s|```)/.test(lines[i]!)) para.push(lines[i++]!);
    blocks.push(<p key={key++} className="my-2 leading-relaxed">{inline(para.join(" "))}</p>);
  }
  return <div className={cn("text-sm text-foreground", className)}>{blocks}</div>;
}

/* ----- LogViewer: lines with a level, filtered by level and text ----- */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  id: string;
  time: string;
  level: LogLevel;
  message: string;
}

const LOG_TONE: Record<LogLevel, string> = {
  debug: "text-muted-foreground",
  info: "text-sky-400",
  warn: "text-amber-400",
  error: "text-red-400",
};

export function LogViewer({ entries, className }: { entries: LogEntry[]; className?: string }) {
  const [level, setLevel] = React.useState<"all" | LogLevel>("all");
  const [query, setQuery] = React.useState("");
  const q = query.toLowerCase();
  const rows = entries.filter((e) => (level === "all" || e.level === level) && e.message.toLowerCase().includes(q));
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          value={[level]}
          onValueChange={(v: string[]) => v[0] && setLevel(v[0] as "all" | LogLevel)}
          variant="outline"
          size="sm"
        >
          {(["all", "debug", "info", "warn", "error"] as const).map((l) => (
            <ToggleGroupItem key={l} value={l} aria-label={`Show ${l}`} className="capitalize">{l}</ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Input placeholder="Filter messages" aria-label="Filter messages" value={query} onChange={(e) => setQuery(e.target.value)} className="h-8 max-w-56" />
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">{rows.length} of {entries.length}</span>
      </div>
      <div className="max-h-72 overflow-auto rounded-lg border bg-card p-2 font-mono text-xs" role="log">
        {rows.map((e) => (
          <div key={e.id} className="flex gap-3 whitespace-pre-wrap py-0.5">
            <span className="shrink-0 text-muted-foreground">{e.time}</span>
            <span className={cn("w-10 shrink-0 uppercase", LOG_TONE[e.level])}>{e.level}</span>
            <span className="min-w-0 flex-1">{e.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----- DiffEditor: line-by-line diff of two texts ----- */

type DiffRow = { kind: "same" | "add" | "del"; text: string; oldNo?: number; newNo?: number };

/** Line diff using a longest-common-subsequence table. Fine for files up to a few thousand lines. */
export function diffLines(oldText: string, newText: string): DiffRow[] {
  const a = oldText.split("\n");
  const b = newText.split("\n");
  const n = a.length;
  const m = b.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i]![j] = a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
    }
  }
  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rows.push({ kind: "same", text: a[i]!, oldNo: i + 1, newNo: j + 1 });
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) {
      rows.push({ kind: "del", text: a[i]!, oldNo: i + 1 });
      i++;
    } else {
      rows.push({ kind: "add", text: b[j]!, newNo: j + 1 });
      j++;
    }
  }
  while (i < n) rows.push({ kind: "del", text: a[i]!, oldNo: ++i });
  while (j < m) rows.push({ kind: "add", text: b[j]!, newNo: ++j });
  return rows;
}

const DIFF_ROW: Record<DiffRow["kind"], string> = {
  same: "",
  add: "bg-emerald-500/15",
  del: "bg-red-500/15",
};
const DIFF_MARK: Record<DiffRow["kind"], string> = { same: " ", add: "+", del: "−" };

export function DiffEditor({ original, modified, className }: { original: string; modified: string; className?: string }) {
  const rows = React.useMemo(() => diffLines(original, modified), [original, modified]);
  const changes = rows.filter((r) => r.kind !== "same").length;
  return (
    <div className={cn("flex flex-col overflow-hidden rounded-lg border bg-card", className)}>
      <div className="border-b px-3 py-1.5 text-xs text-muted-foreground">
        {changes === 0 ? "No differences" : `${changes} changed line${changes === 1 ? "" : "s"}`}
      </div>
      <div className="overflow-auto font-mono text-xs" role="table" aria-label="Diff">
        {rows.map((r, idx) => (
          <div key={idx} className={cn("grid grid-cols-[3rem_3rem_1.5rem_1fr] whitespace-pre", DIFF_ROW[r.kind])}>
            <span className="pr-2 text-right text-muted-foreground select-none">{r.oldNo ?? ""}</span>
            <span className="pr-2 text-right text-muted-foreground select-none">{r.newNo ?? ""}</span>
            <span className="text-center select-none">{DIFF_MARK[r.kind]}</span>
            <span className="pr-3">{r.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
