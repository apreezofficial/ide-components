import { useEffect, useState, type ReactNode } from "react";
import { Files, Play, Save, Search as SearchIcon, Settings as SettingsIcon } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  useContainerWidth,
  LineNumbers,
  type LineMarker,
  type LineNumberMode,
  APIClient,
  AgentTaskList,
  AgentTimeline,
  BlameAnnotation,
  BranchPicker,
  BrowserPreview,
  ChangeReview,
  ChatComposer,
  ChatMessage,
  CheckpointManager,
  CodeBlock,
  CollaborationPanel,
  CommitHistory,
  CommitInput,
  ContextPicker,
  DockerExplorer,
  ExtensionCard,
  ExtensionManager,
  ExtensionMarketplace,
  GitChangesList,
  GitGraph,
  KeybindingEditor,
  MCPServerManager,
  MergeConflictEditor,
  ModelSelector,
  PerformanceMonitor,
  PortManager,
  RemoteConnection,
  SettingsEditor,
  SourceControlPanel,
  SQLQueryEditor,
  StashManager,
  TestExplorer,
  TestResultViewer,
  ThemeEditor,
  TokenUsageIndicator,
  ToolCallCard,
  BreakpointList,
  type SettingDef,
  type Keybinding,
  type Extension,
  type RemoteHost,
  CallStack,
  DebugConsole,
  DiagnosticsPanel,
  DiffEditor,
  FileExplorer,
  FindReplace,
  HexViewer,
  JSONViewer,
  LogViewer,
  MarkdownPreview,
  OutlineView,
  OutputPanel,
  SearchResult,
  SymbolPicker,
  TaskRunner,
  TerminalOutput,
  TerminalTabs,
  VariableInspector,
  WatchExpression,
  DebugLine,
  FileIcon,
  FileTreeItem,
  ImagePreview,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ActivityBar,
  DockPanel,
  FloatingPanel,
  NotificationBell,
  NotificationCenter,
  PanelHeader,
  Sidebar,
  TabOverflow,
  TitleBar,
  Toolbar,
  WelcomeScreen,
  WorkspaceSwitcher,
  Workbench,
  ActionContextMenu,
  ColorPicker,
  ComboboxField,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  ListView,
  PathBreadcrumbs,
  SearchInput,
  Sections,
  ShortcutRecorder,
  Toaster,
  TreeView,
  toast,
  Button,
  Badge,
  IconButton,
  Kbd,
  ProgressBar,
  RadioField,
  SelectField,
  Skeleton,
  Spinner,
  SliderField,
  SwitchField,
  Text,
  UserAvatar,
  CodeEditor,
  CommandPalette,
  FileTree,
  LoginDialog,
  Modal,
  Drawer,
  SearchPanel,
  SplitPane,
  StatusBar,
  TabBar,
  TabGroups,
  Terminal,
  resolveType,
  type EditorDocument,
  type EditorTab,
  type FileNode,
  type FileTreeVariant,
  type LoginValues,
  type OpenRequest,
  type PaletteItem,
  type TabDragPayload,
  type TerminalLine,
} from "../components";
import { AI_MODELS, SettingsDialog, SettingsDrawer, useSettings, type SettingsLayout } from "../settings";
import {
  AiPanel,
  Dropdown,
  IconApple,
  IconFile,
  IconGithub,
  IconGoogle,
  IconMicrosoft,
  ImportDialog,
  MenuBar,
  type AiRequest,
  type AuthProvider,
} from "../components";
import { THEMES, useTheme, type ThemeId } from "../theme";
import { DocsFrame, Hero, SectionBlock, orderSections } from "./shell";
import { Demo, DemoGrid } from "./Demo";
import { cn } from "@/lib/utils";
import { DEEP_TREE, INITIAL_DOCS, TREE } from "./fixtures";
import { FullIdeExample } from "./FullIde";

// ---------- Shared helpers ----------

let lineId = 0;
const line = (text: string, kind: TerminalLine["kind"] = "output"): TerminalLine => ({
  id: lineId++,
  text,
  kind,
});

interface PropDoc {
  name: string;
  type: string;
  description: string;
}

interface SectionDoc {
  id: string;
  title: string;
  summary: string;
  props: PropDoc[];
  example: ReactNode;
}

function ThemeGallery() {
  const { themeId, setThemeId } = useTheme();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Object.values(THEMES).map((t) => (
        <button
          key={t.id}
          type="button"
          className={cn(
            "group flex cursor-pointer flex-col items-start gap-2 rounded-2xl border bg-card/60 p-2.5 text-left text-foreground transition-all hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-soft",
            t.id === themeId && "border-brand ring-2 ring-brand/30",
          )}
          onClick={() => setThemeId(t.id as ThemeId)}
          aria-pressed={t.id === themeId}
        >
          <span
            className="grid h-16 w-full grid-cols-[2fr_1fr] grid-rows-2 gap-px overflow-hidden rounded-xl border border-foreground/15 [&>span]:block [&>span:first-child]:row-span-2"
            style={{ background: t.tokens.bg }}
          >
            <span style={{ background: t.tokens["bg-panel"] }} />
            <span style={{ background: t.tokens.accent }} />
            <span style={{ background: t.tokens["accent-2"] }} />
          </span>
          <span className="flex w-full items-center justify-between px-0.5">
            <span className="text-[13px] font-semibold">{t.name}</span>
            <span className="text-[11px] text-muted-foreground capitalize">{t.mode}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

// ---------- Examples ----------

function SplitPaneExample() {
  return (
    <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm h-[220px]">
      <SplitPane initialSize={120} minSize={60}>
        <div className="px-3.5 py-2.5 text-sm">Left pane</div>
        <div className="px-3.5 py-2.5 text-sm">Right pane. Drag the divider, or focus it and use the arrow keys.</div>
      </SplitPane>
    </div>
  );
}

function TabBarExample() {
  const [tabs, setTabs] = useState<EditorTab[]>([
    { id: "a", title: "main.ts" },
    { id: "b", title: "utils.ts", dirty: true },
    { id: "c", title: "README.md", preview: true },
  ]);
  const [active, setActive] = useState<string | null>("a");

  // Standalone bar: a drop reorders the tabs.
  const moveTab = (payload: TabDragPayload, toIndex: number) => {
    setTabs((list) => {
      const from = list.findIndex((t) => t.id === payload.tabId);
      if (from === -1) return list;
      const next = [...list];
      const [moved] = next.splice(from, 1);
      next.splice(from < toIndex ? toIndex - 1 : toIndex, 0, moved);
      return next;
    });
  };

  return (
    <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm h-[220px]">
      <TabBar
        tabs={tabs}
        activeId={active}
        onSelect={setActive}
        onMoveTab={moveTab}
        onPin={(id) =>
          setTabs((list) => list.map((t) => (t.id === id ? { ...t, preview: false } : t)))
        }
        onClose={(id) => {
          setTabs((t) => t.filter((x) => x.id !== id));
          setActive((cur) => (cur === id ? null : cur));
        }}
      />
      <div className="px-3.5 py-2.5 text-sm mt-auto border-t text-muted-foreground">
        Drag tabs to reorder. Double-click the italic preview tab to keep it open.
      </div>
    </div>
  );
}

const TAB_DOCS: EditorDocument[] = INITIAL_DOCS;

function TabGroupsExample() {
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const [boxRef, boxWidth] = useContainerWidth<HTMLDivElement>();
  const narrow = boxWidth > 0 && boxWidth < 560;
  return (
    <div ref={boxRef} className="flex h-[420px] flex-col overflow-hidden rounded-2xl border bg-background shadow-soft">
      <SplitPane key={narrow ? "stacked" : "side"} direction={narrow ? "vertical" : "horizontal"} initialSize={narrow ? 120 : 190} minSize={90}>
        <div className="flex-1 overflow-auto bg-card py-1">
          <FileTree
            nodes={TREE}
            selectedPath={request?.docId ?? null}
            onSelect={(node) =>
              setRequest({ docId: node.path, preview: true, nonce: Math.random() })
            }
          />
        </div>
        <TabGroups
          documents={TAB_DOCS}
          initialOpenIds={["src/main.ts"]}
          open={request}
          editor={{ minimap: !narrow, folding: true, autocomplete: true, completions: TS_KEYWORDS, lineNumberMode: "relative" }}
        />
      </SplitPane>
    </div>
  );
}

function FileTreeExample() {
  const [selected, setSelected] = useState<string | null>(null);
  const picked = TREE.flatMap(function walk(n: FileNode): FileNode[] {
    return [n, ...(n.children ?? []).flatMap(walk)];
  }).find((n) => n.path === selected);
  const variants: { id: FileTreeVariant; label: string }[] = [
    { id: "default", label: "default" },
    { id: "compact", label: "compact" },
    { id: "boxed", label: "boxed" },
  ];
  return (
    <div className="flex flex-col gap-4">
      {variants.map((v) => (
        <div key={v.id} className="flex flex-col">
          <div className="mb-1.5 font-mono text-xs text-muted-foreground">variant="{v.label}"</div>
          <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm">
            <div className="flex-1 overflow-auto bg-card py-1">
              <FileTree
                nodes={TREE}
                selectedPath={selected}
                onSelect={(n) => setSelected(n.path)}
                variant={v.id}
              />
            </div>
            <div className="px-3.5 py-2.5 text-sm mt-auto border-t text-muted-foreground">
              {picked
                ? `Selected ${picked.path} (type: ${resolveType(picked)})`
                : "Click a folder to expand it, or a file to select it. Arrow keys move between rows."}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function NestedTreeExample() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-4">
      {(["default", "boxed"] as FileTreeVariant[]).map((v) => (
        <div key={v} className="flex flex-col">
          <div className="mb-1.5 font-mono text-xs text-muted-foreground">variant="{v}" · defaultExpanded</div>
          <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm">
            <div className="flex-1 overflow-auto bg-card py-1">
              <FileTree
                nodes={DEEP_TREE}
                selectedPath={selected}
                onSelect={(n) => setSelected(n.path)}
                variant={v}
                defaultExpanded
              />
            </div>
            <div className="px-3.5 py-2.5 text-sm mt-auto border-t text-muted-foreground">
              {selected ?? "Click a file to select it. Folders collapse on click."}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CodeEditorExample() {
  const [value, setValue] = useState(
    "export function greet(name: string) {\n  return `Hello, ${name}`;\n}\n",
  );
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm h-[220px]">
      <CodeEditor
        value={value}
        onChange={setValue}
        language="ts"
        onSave={() => setSaved(new Date().toLocaleTimeString())}
      />
      <div className="px-3.5 py-2.5 text-sm mt-auto border-t text-muted-foreground">
        {saved ? `Saved at ${saved}` : "Syntax highlighted. Tab indents, Ctrl/Cmd+S saves."}
      </div>
    </div>
  );
}

function TerminalExample() {
  const [lines, setLines] = useState<TerminalLine[]>([line("Try: help, echo hi, clear")]);
  const run = (command: string) => {
    const [cmd, ...args] = command.split(" ");
    if (cmd === "clear") return setLines([]);
    const out = [line(`$ ${command}`, "input")];
    if (cmd === "help") out.push(line("Commands: help, echo <text>, clear"));
    else if (cmd === "echo") out.push(line(args.join(" ")));
    else out.push(line(`command not found: ${cmd}`, "error"));
    setLines((prev) => [...prev, ...out]);
  };
  return (
    <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm h-[220px]">
      <Terminal lines={lines} onCommand={run} onClear={() => setLines([])} />
    </div>
  );
}

function StatusBarExample() {
  return (
    <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm">
      <StatusBar
        items={[
          { id: "branch", label: "main" },
          { id: "file", label: "src/main.ts" },
          { id: "lines", label: "4 lines", align: "right" },
        ]}
      />
    </div>
  );
}

function OverlayExample() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  return (
    <div className="px-3.5 py-2.5 text-sm">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary" onClick={() => setModalOpen(true)}>
          Open modal
        </button>
        <button type="button" className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary" onClick={() => setDrawerOpen(true)}>
          Open side drawer
        </button>
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="A modal">
        <p>Press Escape, click outside, or use the close button. Focus returns to the button.</p>
      </Modal>
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="A side drawer" side="right">
        <p>Drawers slide in from an edge. Use side="left" for the other side.</p>
      </Drawer>
    </div>
  );
}

const PALETTE_ITEMS: PaletteItem[] = [
  { id: "new", label: "New file", hint: "Ctrl+N", run: () => {} },
  { id: "open", label: "Open file", hint: "Ctrl+O", run: () => {} },
  { id: "save", label: "Save", hint: "Ctrl+S", run: () => {} },
  { id: "theme", label: "Toggle theme", run: () => {} },
];

function CommandPaletteExample() {
  const [open, setOpen] = useState(false);
  const [lastRun, setLastRun] = useState<string | null>(null);
  const items = PALETTE_ITEMS.map((i) => ({ ...i, run: () => setLastRun(i.label) }));
  return (
    <div className="px-3.5 py-2.5 text-sm">
      <button type="button" className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary" onClick={() => setOpen(true)}>
        Open command palette
      </button>
      <span className="text-sm text-muted-foreground">{lastRun ? ` Last command: ${lastRun}` : " Type to filter, arrows to move, Enter to run."}</span>
      <CommandPalette open={open} onClose={() => setOpen(false)} items={items} />
    </div>
  );
}

function SearchPanelExample() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm">
      <div className="px-3.5 py-2.5 text-sm">
        <SearchPanel
          documents={TAB_DOCS}
          onOpenMatch={(docId, lineNo) => setOpened(`${docId}:${lineNo}`)}
        />
      </div>
      <div className="px-3.5 py-2.5 text-sm mt-auto border-t text-muted-foreground">
        {opened ? `Clicked ${opened}` : "Try “greet”. Match case and regex toggles are on the right."}
      </div>
    </div>
  );
}

const SETTINGS_VARIANTS: { id: "drawer" | SettingsLayout; label: string; note: string }[] = [
  { id: "drawer", label: "Side drawer", note: "Slides in from the right. Flat list." },
  { id: "popup", label: "Popup", note: "A small centered dialog, sections stacked." },
  { id: "sidenav", label: "Side navigation", note: "Wide dialog with section links on the left." },
  { id: "fullpage", label: "Full page (75%)", note: "Covers the window; the layout is scaled to 75%." },
];

function SettingsExample() {
  const [open, setOpen] = useState<"drawer" | SettingsLayout | null>(null);
  const { settings } = useSettings();
  return (
    <div className="px-3.5 py-2.5 text-sm">
      <div className="flex flex-wrap gap-2">
        {SETTINGS_VARIANTS.map((v) => (
          <button key={v.id} type="button" className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary" onClick={() => setOpen(v.id)}>
            {v.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Current AI model: {AI_MODELS.find((m) => m.id === settings.ai.model)?.label}. Changes are saved in this browser.
      </p>
      <SettingsDrawer open={open === "drawer"} onClose={() => setOpen(null)} />
      {open && open !== "drawer" && (
        <SettingsDialog open layout={open} onClose={() => setOpen(null)} account={null} />
      )}
    </div>
  );
}

const DEMO_PROVIDERS: AuthProvider[] = [
  { id: "github", label: "Continue with GitHub", icon: <IconGithub size={18} />, run: () => wait() },
  { id: "google", label: "Continue with Google", icon: <IconGoogle size={18} />, run: () => wait() },
  { id: "apple", label: "Continue with Apple", icon: <IconApple size={18} />, run: () => wait() },
  { id: "microsoft", label: "Continue with Microsoft", icon: <IconMicrosoft size={18} />, run: () => wait() },
];

function wait() {
  return new Promise<void>((resolve) => setTimeout(resolve, 400));
}

function LoginExample() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(false);
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const handleSubmit = async (values: LoginValues) => {
    // Demo only: nothing is sent. Throw to show an error instead.
    await wait();
    setSignedIn(values.email);
    setOpen(false);
  };
  return (
    <div className="px-3.5 py-2.5 text-sm">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary" onClick={() => setOpen(true)}>
          Dialog with providers
        </button>
        <button type="button" className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary" onClick={() => setPage((p) => !p)}>
          {page ? "Hide" : "Show"} full-page variant
        </button>
      </div>
      <span className="text-sm text-muted-foreground">
        {signedIn ? ` Signed in as ${signedIn} (demo, nothing was sent).` : " Demo only: no data leaves the page."}
      </span>
      <LoginDialog
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        providers={DEMO_PROVIDERS}
      />
      {page && (
        <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm">
          <LoginDialog
            open
            variant="page"
            onClose={() => setPage(false)}
            onSubmit={handleSubmit}
            providers={DEMO_PROVIDERS.slice(0, 2)}
            defaultMode="sign-up"
          />
        </div>
      )}
    </div>
  );
}

function MenuExample() {
  const [last, setLast] = useState("Nothing chosen yet");
  const items = (group: string) => [
    { id: `${group}-1`, label: "New file", hint: "Ctrl+N", icon: <IconFile size={14} />, run: () => setLast("New file") },
    { id: `${group}-2`, label: "Show hidden", checked: true, run: () => setLast("Show hidden") },
    { id: `${group}-sep`, label: "", separator: true },
    { id: `${group}-3`, label: "Delete", danger: true, run: () => setLast("Delete") },
    { id: `${group}-4`, label: "Locked", disabled: true, run: () => {} },
  ];
  return (
    <div className="px-3.5 py-2.5 text-sm">
      <MenuBar
        menus={[
          { id: "file", label: "File", items: items("file") },
          { id: "view", label: "View", items: items("view") },
        ]}
      />
      <div className="flex flex-col gap-4">
        <Dropdown label="Options" items={items("opts")} />
        <Dropdown label="Align right" items={items("right")} align="right" />
      </div>
      <p className="text-sm text-muted-foreground">Last chosen: {last}. Arrow keys move, Enter runs, Escape closes.</p>
    </div>
  );
}

function ImportExample() {
  const [open, setOpen] = useState(false);
  const [imported, setImported] = useState<string[]>([]);
  return (
    <div className="px-3.5 py-2.5 text-sm">
      <button type="button" className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary" onClick={() => setOpen(true)}>
        Import files
      </button>
      <span className="text-sm text-muted-foreground">
        {imported.length ? ` Imported: ${imported.join(", ")}` : " Files are read in this browser and never uploaded."}
      </span>
      <ImportDialog
        open={open}
        onClose={() => setOpen(false)}
        onImport={(files) => setImported(files.map((f) => f.name))}
      />
    </div>
  );
}

function AiExample() {
  const [aiOpen, setAiOpen] = useState(true);
  const [request, setRequest] = useState<AiRequest | null>(null);
  const { settings } = useSettings();
  return (
    <div className="flex h-[280px] flex-col overflow-hidden rounded-lg border bg-background shadow-sm h-[220px]">
      <div className="flex flex-wrap gap-2 px-3.5 py-2.5 text-sm">
        <button
          type="button"
          className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary"
          onClick={() => setRequest({ prompt: "Explain this function.", nonce: Math.random() })}
        >
          Send a prompt
        </button>
        <button type="button" className="inline-flex cursor-pointer items-center rounded-md border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary" onClick={() => setAiOpen((o) => !o)}>
          {aiOpen ? "Hide" : "Show"} panel
        </button>
      </div>
      {aiOpen && (
        <AiPanel
          modelLabel={AI_MODELS.find((m) => m.id === settings.ai.model)?.label}
          contextLabel="src/main.ts"
          request={request}
          onClose={() => setAiOpen(false)}
          onAsk={async (prompt) => {
            await wait();
            return `Demo reply. No model is connected, so nothing was sent. Your request: "${prompt}"`;
          }}
        />
      )}
    </div>
  );
}

// ---------- Sections ----------

function PrimitivesExample() {
  const [theme, setTheme] = useState("daylight");
  const [autoSave, setAutoSave] = useState(true);
  const [wrap, setWrap] = useState<"off" | "on" | "word">("on");
  const [fontSize, setFontSize] = useState(14);
  const [progress, setProgress] = useState(40);
  return (
    <div className="grid gap-6 rounded-lg border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <IconButton label="Run" icon={<Text as="span" variant="code">▶</Text>} />
        <IconButton label="Save" variant="secondary" icon={<Text as="span" variant="code">💾</Text>} />
        <IconButton label="Delete file" variant="destructive" icon={<Text as="span" variant="code">✕</Text>} />
        <Badge>3 errors</Badge>
        <Badge variant="secondary">Draft</Badge>
        <Badge variant="outline">main</Badge>
        <Spinner />
        <Text variant="small" as="span">Ctrl+<Kbd>P</Kbd> to open a file</Text>
        <UserAvatar name="Ada Lovelace" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Theme"
          value={theme}
          onValueChange={setTheme}
          options={[
            { value: "midnight", label: "Midnight" },
            { value: "daylight", label: "Daylight" },
            { value: "dracula", label: "Dracula" },
          ]}
        />
        <SwitchField label="Auto save" description="Save files after a pause." checked={autoSave} onCheckedChange={setAutoSave} />
        <RadioField
          label="Word wrap"
          value={wrap}
          onValueChange={(v) => setWrap(v as "off" | "on" | "word")}
          options={[
            { value: "off", label: "Off" },
            { value: "on", label: "On" },
            { value: "word", label: "Word" },
          ]}
        />
        <SliderField label="Font size" min={10} max={24} value={fontSize} onValueChange={setFontSize} />
      </div>
      <div className="grid gap-3">
        <ProgressBar label="Indexing workspace" value={progress} />
        <div className="flex gap-2">
          <button type="button" className="text-xs underline" onClick={() => setProgress((p) => Math.min(100, p + 20))}>
            Advance progress
          </button>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="size-8 rounded-full" />
      </div>
    </div>
  );
}

const TABLE_ROWS = [
  { id: "1", name: "main.ts", size: 1420, modified: "2 hours ago" },
  { id: "2", name: "utils.ts", size: 980, modified: "yesterday" },
  { id: "3", name: "README.md", size: 3200, modified: "last week" },
];

function Level2Example() {
  const [query, setQuery] = useState("");
  const [selectedNode, setSelectedNode] = useState<string | null>("src-main");
  const [selectedItem, setSelectedItem] = useState<string | null>("a");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [color, setColor] = useState("#3b82f6");
  const [shortcut, setShortcut] = useState<string | null>("Ctrl+Shift+P");
  const [combo, setCombo] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [path, setPath] = useState(["project", "src", "components"]);
  const items = Array.from({ length: 500 }, (_, i) => ({ id: String.fromCharCode(97 + (i % 26)) + i, label: `Item ${i + 1}`, description: i % 3 === 0 ? "Has a description" : undefined }));
  const filtered = items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="grid gap-6 rounded-lg border bg-card p-5">
      <Toaster />
      <SearchInput value={query} onValueChange={setQuery} label="Search files" />
      <PathBreadcrumbs segments={path.map((p, i) => ({ id: String(i), label: p }))} onNavigate={(seg) => setPath(path.slice(0, Number(seg.id) + 1))} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TreeView
          label="Project tree"
          selectedId={selectedNode}
          onSelect={(n) => setSelectedNode(n.id)}
          defaultExpandedIds={["src"]}
          nodes={[
            { id: "src", label: "src", children: [{ id: "src-main", label: "main.ts" }, { id: "src-utils", label: "utils.ts" }] },
            { id: "readme", label: "README.md" },
          ]}
        />
        <div className="grid gap-2">
          <ListView label="Results" items={filtered.slice(0, 500)} selectedId={selectedItem} onSelect={(i) => setSelectedItem(i.id)} height={200} />
          <span className="text-xs text-muted-foreground">{filtered.length} items, drawn with virtualization</span>
        </div>
      </div>
      <DataTable
        label="Files"
        selectable
        selectedKeys={selectedRows}
        onSelectionChange={setSelectedRows}
        rowKey={(r) => r.id}
        columns={[
          { id: "name", header: "Name", sortable: true, accessor: (r) => r.name },
          { id: "size", header: "Size", sortable: true, align: "right", accessor: (r) => r.size, render: (r) => `${(r.size / 1024).toFixed(1)} KB` },
          { id: "modified", header: "Modified", accessor: (r) => r.modified },
        ]}
        rows={TABLE_ROWS}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <ColorPicker label="Accent color" value={color} onValueChange={setColor} swatches={["#3b82f6", "#22c55e", "#f59e0b", "#ef4444"]} />
        <ShortcutRecorder label="Open palette" value={shortcut} onValueChange={setShortcut} />
        <ComboboxField label="Language" value={combo} onValueChange={setCombo} options={[{ value: "ts", label: "TypeScript" }, { value: "py", label: "Python" }, { value: "rs", label: "Rust" }]} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => toast.success("File saved")}>Show toast</Button>
        <Button variant="outline" onClick={() => setConfirmOpen(true)}>Delete file…</Button>
        <ActionContextMenu
          actions={[
            { id: "open", label: "Open", hint: "Enter", run: () => toast("Opened") },
            { id: "rename", label: "Rename", run: () => toast("Rename") },
            { id: "delete", label: "Delete", danger: true, separatorBefore: true, run: () => setConfirmOpen(true) },
          ]}
        >
          <span className="inline-flex h-8 items-center rounded-md border px-3 text-sm">Right-click me</span>
        </ActionContextMenu>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this file?"
        description="This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => toast.error("Deleted")}
      />
      <Sections defaultOpen={["a"]} sections={[{ id: "a", title: "Problems", content: <Text variant="muted">No problems found.</Text> }, { id: "b", title: "Output", content: <Text variant="muted">Build finished.</Text> }]} />
      <div className="grid gap-5 sm:grid-cols-2">
        <EmptyState title="No open editors" description="Open a file from the explorer to start." action={{ label: "Open file", onClick: () => toast("Open") }} />
        <ErrorState message="The file could not be read." onRetry={() => toast("Retrying")} details="ENOENT: no such file" />
      </div>
    </div>
  );
}

function Level3Example() {
  const [active, setActive] = useState<string | null>("explorer");
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState([
    { id: "n1", title: "Build succeeded", message: "3 files compiled in 0.4s", level: "info" as const, time: "09:12" },
    { id: "n2", title: "Unused variable", message: "utils.ts line 12", level: "warning" as const, time: "09:14" },
    { id: "n3", title: "Type error", message: "main.ts: expected string", level: "error" as const, time: "09:20" },
  ]);
  const [dock, setDock] = useState<"bottom" | "left" | "right">("bottom");
  const [ws, setWs] = useState("demo");
  const [showFloat, setShowFloat] = useState(true);
  const workspaces = [{ id: "demo", name: "ide-components", path: "~/Desktop/ap/ide-components" }, { id: "other", name: "api-server", path: "~/code/api-server" }];
  const [frameRef, frameWidth] = useContainerWidth<HTMLDivElement>();
  const narrow = frameWidth > 0 && frameWidth < 640;
  // Start with the sidebar closed when it would float over the editor.
  useEffect(() => {
    if (narrow) {
      setActive(null);
      setShowFloat(false);
    }
  }, [narrow]);
  const frame = "h-[480px] overflow-hidden rounded-2xl border shadow-soft";
  return (
    <div className="grid gap-6">
      <div ref={frameRef} className={frame}>
        <Workbench
          panelHeight={150}
          secondarySidebar={
            <Sidebar title="Outline">
              <div className="p-3 text-xs text-muted-foreground">Drag the left edge of this panel to resize it. Double-click the edge to reset.</div>
            </Sidebar>
          }
          titleBar={
            <TitleBar
              title="ide-components"
              project="main.ts"
              leading={<span className="px-2 text-xs font-medium">File</span>}
              trailing={
                <div className="flex items-center gap-1">
                  <WorkspaceSwitcher workspaces={workspaces} activeId={ws} onSwitch={(w) => setWs(w.id)} />
                  <NotificationBell count={notes.length} onClick={() => setNotesOpen(true)} />
                </div>
              }
            />
          }
          activityBar={
            <ActivityBar
              activeId={active}
              onSelect={(id) => setActive(active === id ? null : id)}
              items={[
                { id: "explorer", label: "Explorer", icon: <Files className="size-[18px]" /> },
                { id: "search", label: "Search", icon: <SearchIcon className="size-[18px]" />, badge: 2 },
                { id: "run", label: "Run", icon: <Play className="size-[18px]" /> },
              ]}
              bottomItems={[{ id: "settings", label: "Settings", icon: <SettingsIcon className="size-[18px]" /> }]}
            />
          }
          sidebar={
            active ? (
              <Sidebar title={active === "explorer" ? "Explorer" : active === "search" ? "Search" : "Run"}>
                <div className="p-3 text-sm text-muted-foreground">Contents of {active}.</div>
              </Sidebar>
            ) : undefined
          }
          panel={
            <DockPanel title="Terminal" defaultDock="bottom" onDock={setDock}>
              <div className="p-3 font-mono text-xs text-muted-foreground">$ npm run build</div>
            </DockPanel>
          }
          statusBar={
            <StatusBar
              items={[
                { id: "branch", label: "main" },
                { id: "pos", label: "Ln 7, Col 1", align: "right" },
                { id: "lang", label: "TypeScript", align: "right" },
              ]}
            />
          }
        >
          <div className="relative h-full">
            <div className="flex items-center justify-between border-b">
              <Toolbar actions={[{ id: "run", label: "Run", icon: <Play className="size-4" />, onClick: () => {} }, "separator", { id: "save", label: "Save", icon: <Save className="size-4" />, onClick: () => {} }]} />
              <TabOverflow hidden={[{ id: "a", title: "utils.ts" }, { id: "b", title: "README.md", dirty: true }]} activeId="a" onSelect={() => {}} />
            </div>
            <WelcomeScreen
              appName="ide-components"
              actions={[{ id: "open", label: "Open folder…", hint: "Ctrl+O", onRun: () => {} }, { id: "new", label: "New file", onRun: () => {} }]}
              recent={[{ id: "r1", name: "api-server", path: "~/code/api-server" }]}
              className="h-auto py-8"
            />
            {showFloat && (
              <FloatingPanel title="Problems" initialX={40} initialY={40} width={260} height={130} onClose={() => setShowFloat(false)}>
                <p className="text-xs">1 error, 1 warning</p>
              </FloatingPanel>
            )}
          </div>
        </Workbench>
      </div>
      <NotificationCenter
        open={notesOpen}
        onOpenChange={setNotesOpen}
        notifications={notes}
        onDismiss={(id) => setNotes((n) => n.filter((x) => x.id !== id))}
        onClearAll={() => setNotes([])}
      />
      <div className="text-xs text-muted-foreground">{dock !== "bottom" ? `Panel docked ${dock}.` : "Panel docked at the bottom."} Drag the Problems window by its header.</div>
    </div>
  );
}

function Level4Example() {
  const [text, setText] = useState("const greeting = 'hello';\nconst name = 'world';\nconsole.log(greeting, name);");
  const [watches, setWatches] = useState([{ id: "w1", expression: "name", value: "world" }]);
  const [bps, setBps] = useState([{ id: "b1", file: "main.ts", line: 3, enabled: true }]);
  const [debugLines, setDebugLines] = useState<DebugLine[]>([{ id: "d0", kind: "output", text: "Debugger attached." }]);
  const [term, setTerm] = useState("t1");
  const [selected, setSelected] = useState<string | null>(null);
  const original = "line one\nline two\nline three";
  const modified = "line one\nline 2\nline three\nline four";
  const md = "# Notes\n\nSome **bold** text and `code`.\n\n- first item\n- [docs](https://example.com)\n\n```\nnpm run build\n```";
  const bytes = new TextEncoder().encode("IDE\x00\x01 hello, bytes!\nsecond row");
  return (
    <Tabs defaultValue="explorer" className="rounded-2xl border bg-card/40 p-3 sm:p-4">
      <TabsList>
        <TabsTrigger value="explorer">Explorer</TabsTrigger>
        <TabsTrigger value="search">Search</TabsTrigger>
        <TabsTrigger value="problems">Problems</TabsTrigger>
        <TabsTrigger value="terminal">Terminal</TabsTrigger>
        <TabsTrigger value="tasks">Tasks</TabsTrigger>
        <TabsTrigger value="debug">Debug</TabsTrigger>
        <TabsTrigger value="viewers">Viewers</TabsTrigger>
      </TabsList>
      <TabsContent value="explorer" className="pt-4">
        <DemoGrid>
          <Demo title="FileExplorer" hint="Click a folder to open it">
            <FileExplorer
              title="Project"
              selectedPath={selected}
              onOpen={(e) => setSelected(e.path)}
              defaultExpandedPaths={["src"]}
              entries={[
                { path: "src", name: "src", kind: "folder", children: [{ path: "src/main.ts", name: "main.ts", kind: "file" }, { path: "src/utils.ts", name: "utils.ts", kind: "file" }] },
                { path: "README.md", name: "README.md", kind: "file" },
                { path: "dist", name: "dist", kind: "symlink" },
              ]}
            />
          </Demo>
          <Demo title="FileTreeItem and FileIcon" hint="Git status colors">
            <div className="flex flex-col gap-2">
              <FileTreeItem name="main.ts" kind="file" status="modified" />
              <FileTreeItem name="new-file.ts" kind="file" status="untracked" />
              <FileTreeItem name="assets" kind="folder" open />
              <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                <FileIcon name="data.json" /> json <FileIcon name="image.png" /> image
              </div>
            </div>
          </Demo>
        </DemoGrid>
      </TabsContent>
      <TabsContent value="search" className="pt-4">
        <DemoGrid>
          <Demo title="FindReplace" hint="Type in Find to highlight matches" wide>
            <FindReplace text={text} onReplace={setText} />
          </Demo>
          <Demo title="SearchResult">
            <SearchResult file="src/main.ts" line={1} lineText="const greeting = 'hello';" range={[6, 14]} />
          </Demo>
          <Demo title="OutlineView">
            <OutlineView symbols={[{ id: "f", name: "greet", kind: "function", line: 3, children: [{ id: "v", name: "name", kind: "variable", line: 4 }] }]} />
          </Demo>
          <Demo title="SymbolPicker" hint="Filter by name" wide>
            <SymbolPicker symbols={[{ id: "f", name: "greet", kind: "function", line: 3 }, { id: "c", name: "Store", kind: "class", line: 10 }]} onPick={() => {}} />
          </Demo>
        </DemoGrid>
      </TabsContent>
      <TabsContent value="problems" className="pt-4">
        <Demo title="DiagnosticsPanel" hint="Errors and warnings with locations">
          <DiagnosticsPanel diagnostics={[{ id: "1", severity: "error", message: "Type 'number' is not assignable to type 'string'.", file: "src/main.ts", line: 7, column: 3 }, { id: "2", severity: "warning", message: "'name' is declared but never used.", file: "src/utils.ts", line: 12 }]} />
        </Demo>
      </TabsContent>
      <TabsContent value="terminal" className="pt-4">
        <DemoGrid>
          <Demo title="TerminalTabs" hint="Sessions with a running dot" wide>
            <TerminalTabs sessions={[{ id: "t1", title: "zsh", running: true }, { id: "t2", title: "node" }]} activeId={term} onSelect={setTerm} onNew={() => {}} onClose={() => {}} />
          </Demo>
          <Demo title="TerminalOutput" hint="ANSI colors">
            <TerminalOutput text={"\x1b[32m✔\x1b[0m build ok\n\x1b[33m⚠\x1b[0m 1 warning\n\x1b[31m✖\x1b[0m 1 error"} />
          </Demo>
          <Demo title="OutputPanel" hint="Switch channels">
            <OutputPanel channels={[{ id: "build", name: "Build", text: "compiling…\ndone" }, { id: "log", name: "Log", text: "ready" }]} />
          </Demo>
        </DemoGrid>
      </TabsContent>
      <TabsContent value="tasks" className="pt-4">
        <Demo title="TaskRunner" hint="Run a task with the play button">
          <TaskRunner tasks={[{ id: "build", label: "Build", command: "npm run build" }, { id: "test", label: "Test", command: "npm test" }]} states={{ build: "passed", test: "failed" }} onRun={() => {}} />
        </Demo>
      </TabsContent>
      <TabsContent value="debug" className="pt-4">
        <DemoGrid>
          <Demo title="DebugConsole" hint="Evaluate an expression">
            <DebugConsole lines={debugLines} onEvaluate={(expr) => setDebugLines((l) => [...l, { id: crypto.randomUUID(), kind: "input", text: expr }, { id: crypto.randomUUID(), kind: "output", text: `→ ${expr}` }])} />
          </Demo>
          <Demo title="VariableInspector" hint="Expand objects">
            <VariableInspector variables={{ greeting: "hello", count: 2, user: { name: "Ada" } }} />
          </Demo>
          <Demo title="CallStack">
            <CallStack frames={[{ id: "f1", name: "greet", file: "src/main.ts", line: 3 }, { id: "f2", name: "main", file: "src/main.ts", line: 9 }]} activeId="f1" />
          </Demo>
          <Demo title="BreakpointList" hint="Toggle or remove">
            <BreakpointList breakpoints={bps} onToggle={(id) => setBps((b) => b.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)))} onRemove={(id) => setBps((b) => b.filter((x) => x.id !== id))} />
          </Demo>
          <Demo title="WatchExpression" hint="Add an expression to watch" wide>
            <WatchExpression watches={watches} onAdd={(e) => setWatches((w) => [...w, { id: crypto.randomUUID(), expression: e, value: e }])} onRemove={(id) => setWatches((w) => w.filter((x) => x.id !== id))} />
          </Demo>
        </DemoGrid>
      </TabsContent>
      <TabsContent value="viewers" className="pt-4">
        <DemoGrid>
          <Demo title="JSONViewer" hint="Collapsible tree">
            <JSONViewer value={{ name: "ide", tags: ["ts", "react"], version: 1, nested: { ok: true } }} />
          </Demo>
          <Demo title="HexViewer">
            <HexViewer bytes={bytes} />
          </Demo>
          <Demo title="MarkdownPreview" hint="Safe: no raw HTML">
            <MarkdownPreview source={md} />
          </Demo>
          <Demo title="LogViewer" hint="Filter by level or text">
            <LogViewer entries={[{ id: "1", time: "09:01", level: "info", message: "Server started" }, { id: "2", time: "09:02", level: "warn", message: "Slow query" }, { id: "3", time: "09:03", level: "error", message: "Connection refused" }]} />
          </Demo>
          <Demo title="DiffEditor" hint="Line diff" wide>
            <DiffEditor original={original} modified={modified} />
          </Demo>
          <Demo title="ImagePreview" hint="Zoom and fit" wide>
            <ImagePreview src="/favicon.svg" alt="Sample image" className="h-40" />
          </Demo>
        </DemoGrid>
      </TabsContent>
    </Tabs>
  );
}

function Level5Example() {
  const [changes, setChanges] = useState([
    { path: "src/components/Agent.tsx", status: "modified" as const, staged: true },
    { path: "src/docs/Docs.tsx", status: "modified" as const, staged: false },
    { path: "src/components/New.tsx", status: "untracked" as const, staged: false },
  ]);
  const [proposed, setProposed] = useState([
    { id: "p1", file: "src/main.ts", original: "const x = 1;\nconsole.log(x);", modified: "const x = 2;\nconsole.log(x);" },
  ]);
  const [model, setModel] = useState("haiku");
  const [theme, setTheme] = useState({ background: "#0f172a", foreground: "#e2e8f0", accent: "#38bdf8", muted: "#1e293b" });
  const [settings, setSettings] = useState<SettingDef[]>([
    { id: "wrap", label: "Word wrap", description: "Wrap long lines in the editor.", type: "boolean", value: true },
    { id: "size", label: "Font size", type: "number", value: 14 },
    { id: "eol", label: "Line endings", type: "choice", value: "LF", choices: ["LF", "CRLF"] },
  ]);
  const [bindings, setBindings] = useState<Keybinding[]>([{ id: "palette", command: "Open command palette", shortcut: "Ctrl+Shift+P" }, { id: "save", command: "Save file", shortcut: "Ctrl+S" }]);
  const [exts, setExts] = useState<Extension[]>([
    { id: "e1", name: "Prettier", publisher: "Prettier", description: "Format code on save.", installs: 9000000, installed: true, enabled: true },
    { id: "e2", name: "ESLint", publisher: "Microsoft", description: "Lint JavaScript and TypeScript.", installs: 12000000, installed: true, enabled: false },
    { id: "e3", name: "GitLens", publisher: "GitKraken", description: "Blame and history inside the editor.", installs: 8000000 },
  ]);
  const [conflicts, setConflicts] = useState([{ id: "c1", file: "src/app.ts", current: "const mode = 'dark';", incoming: "const mode = 'light';" }]);
  const [tasks] = useState([{ id: "t1", label: "Read files", status: "done" as const }, { id: "t2", label: "Edit Docs.tsx", status: "running" as const }, { id: "t3", label: "Run tests", status: "queued" as const }]);
  const [msgs] = useState([{ id: "m1", role: "user" as const, text: "Rename the button label." }, { id: "m2", role: "assistant" as const, text: "Done. I changed the label to Save." }]);
  const [attached, setAttached] = useState<string[]>(["src/main.ts"]);
  const [mcp, setMcp] = useState([{ id: "s1", name: "filesystem", transport: "stdio" as const, enabled: true, tools: 6 }, { id: "s2", name: "docs-search", transport: "http" as const, enabled: false, tools: 3 }]);
  const [remotes, setRemotes] = useState<RemoteHost[]>([{ id: "h1", name: "build-box", address: "ssh dev@10.0.0.4", status: "offline" }]);
  return (
    <Tabs defaultValue="git" className="rounded-2xl border bg-card/40 p-3 sm:p-4">
      <TabsList>
        <TabsTrigger value="git">Git</TabsTrigger>
        <TabsTrigger value="ai">AI and agents</TabsTrigger>
        <TabsTrigger value="pro">Professional</TabsTrigger>
      </TabsList>
      <TabsContent value="git" className="pt-4">
        <DemoGrid>
          <Demo title="SourceControlPanel" hint="Stage files, write a message, commit" wide>
            <SourceControlPanel
              branch="main"
              changes={changes}
              onToggleStaged={(c) => setChanges((cs) => cs.map((x) => (x.path === c.path ? { ...x, staged: !x.staged } : x)))}
              onCommit={() => {}}
              commits={[{ id: "a1b2c3d4", message: "feat: add Level 4", author: "apreezofficial", date: "today", refs: ["main"] }, { id: "e5f6a7b8", message: "fix: tab drag", author: "apreezofficial", date: "yesterday" }]}
            />
          </Demo>
          <Demo title="GitGraph" hint="Lanes drawn as SVG">
            <GitGraph commits={[{ id: "c3", message: "Merge feature", lane: 0, parents: ["c2", "c1"] }, { id: "c2", message: "Feature work", lane: 1, parents: ["c0"] }, { id: "c1", message: "Fix bug", lane: 0, parents: ["c0"] }, { id: "c0", message: "Initial commit", lane: 0, parents: [] }]} />
          </Demo>
          <Demo title="BranchPicker" hint="Switch or create">
            <BranchPicker branches={["main", "feature/tabs", "fix/drag"]} current="main" onCheckout={() => {}} onCreate={() => {}} />
          </Demo>
          <Demo title="StashManager">
            <StashManager stashes={[{ id: "s1", message: "WIP: menus", date: "2 hours ago" }]} onApply={() => {}} onDrop={() => {}} />
          </Demo>
          <Demo title="BlameAnnotation">
            <BlameAnnotation author="apreezofficial" date="2 days ago" commit="a1b2c3d4e5" summary="feat: add menus" />
          </Demo>
          <Demo title="MergeConflictEditor" hint="Pick a side" wide>
            <MergeConflictEditor conflicts={conflicts} onResolve={(id, choice) => setConflicts((cs) => cs.map((c) => (c.id === id ? { ...c, resolved: choice } : c)))} />
          </Demo>
          <Demo title="GitChangesList">
            <GitChangesList changes={changes} />
          </Demo>
          <Demo title="CommitInput" hint="Disabled with nothing staged">
            <CommitInput stagedCount={0} onCommit={() => {}} />
          </Demo>
          <Demo title="CommitHistory" hint="Empty state" wide>
            <CommitHistory commits={[]} />
          </Demo>
        </DemoGrid>
      </TabsContent>
      <TabsContent value="ai" className="pt-4">
        <DemoGrid>
          <Demo title="ChatMessage and CodeBlock" hint="Apply or copy the code" wide>
            <div className="grid gap-3">
              <ChatMessage role="user">Rename the button label.</ChatMessage>
              <ChatMessage role="assistant" meta="just now">
                Done. Here is the change:
                <CodeBlock language="tsx" code={"<Button>Save</Button>"} onApply={() => {}} />
              </ChatMessage>
            </div>
          </Demo>
          <Demo title="ChatComposer and ModelSelector" hint="Attach context, pick a model" wide>
            <ChatComposer
              onSend={() => {}}
              attachments={attached}
              onRemoveAttachment={(a) => setAttached((x) => x.filter((y) => y !== a))}
              footer={<ModelSelector models={[{ id: "haiku", name: "Haiku 5.5", contextWindow: 200000 }, { id: "sonnet", name: "Sonnet 5.5", contextWindow: 200000 }]} value={model} onValueChange={setModel} />}
            />
          </Demo>
          <Demo title="ContextPicker" hint="Click to attach">
            <ContextPicker items={[{ id: "1", label: "src/main.ts", kind: "file" }, { id: "2", label: "src/components", kind: "folder" }, { id: "3", label: "greet", kind: "symbol" }]} onPick={(i) => setAttached((a) => [...a, i.label])} />
          </Demo>
          <Demo title="TokenUsageIndicator" hint="Turns amber near the limit">
            <TokenUsageIndicator used={142000} limit={200000} />
          </Demo>
          <Demo title="ChangeReview" hint="Accept or reject an edit" wide>
            <ChangeReview changes={proposed} onDecide={(id, status) => setProposed((p) => p.map((c) => (c.id === id ? { ...c, status } : c)))} />
          </Demo>
          <Demo title="AgentTaskList">
            <AgentTaskList tasks={tasks} />
          </Demo>
          <Demo title="AgentTimeline">
            <AgentTimeline events={[{ id: "1", time: "09:01", label: "Read src/main.ts" }, { id: "2", time: "09:02", label: "Proposed an edit", detail: "1 file" }]} />
          </Demo>
          <Demo title="ToolCallCard">
            <ToolCallCard name="read_file" input={'{ "path": "src/main.ts" }'} output={"const x = 1;"} status="ok" />
          </Demo>
          <Demo title="CheckpointManager">
            <CheckpointManager checkpoints={[{ id: "k1", label: "Before rename", time: "09:01" }]} onRestore={() => {}} />
          </Demo>
          <Demo title="MCPServerManager" hint="Turn servers on or off" wide>
            <MCPServerManager servers={mcp} onToggle={(id, enabled) => setMcp((s) => s.map((x) => (x.id === id ? { ...x, enabled } : x)))} />
          </Demo>
        </DemoGrid>
      </TabsContent>
      <TabsContent value="pro" className="pt-4">
        <DemoGrid>
          <Demo title="SettingsEditor" hint="Search, toggle, edit">
            <SettingsEditor settings={settings} onChange={(id, value) => setSettings((s) => s.map((x) => (x.id === id ? { ...x, value } : x)))} />
          </Demo>
          <Demo title="KeybindingEditor" hint="Click a shortcut to record">
            <KeybindingEditor bindings={bindings} onChange={(id, shortcut) => setBindings((b) => b.map((x) => (x.id === id ? { ...x, shortcut } : x)))} />
          </Demo>
          <Demo title="ThemeEditor" hint="Edit colors, see the preview" wide>
            <ThemeEditor tokens={theme} onChange={setTheme} />
          </Demo>
          <Demo title="ExtensionManager">
            <ExtensionManager extensions={exts} onToggle={(e, enabled) => setExts((x) => x.map((y) => (y.id === e.id ? { ...y, enabled } : y)))} />
          </Demo>
          <Demo title="ExtensionMarketplace">
            <ExtensionMarketplace extensions={exts} onInstall={(e) => setExts((x) => x.map((y) => (y.id === e.id ? { ...y, installed: true, enabled: true } : y)))} />
          </Demo>
          <Demo title="APIClient" hint="Sends nothing real" wide>
            <APIClient onSend={async () => ({ status: 200, timeMs: 42, body: { ok: true, items: [1, 2] } })} />
          </Demo>
          <Demo title="PortManager">
            <PortManager ports={[{ port: 5173, process: "vite", listening: true }, { port: 8080, process: "api", listening: false }]} />
          </Demo>
          <Demo title="PerformanceMonitor">
            <PerformanceMonitor cpu={34} memory={512} history={[20, 25, 40, 35, 34, 50, 34]} />
          </Demo>
          <Demo title="TestExplorer">
            <TestExplorer tests={[{ id: "suite", name: "Parser", children: [{ id: "t1", name: "reads tokens", status: "passed" }, { id: "t2", name: "errors on eof", status: "failed" }] }]} />
          </Demo>
          <Demo title="TestResultViewer">
            <TestResultViewer passed={1} failed={1} skipped={0} duration="1.2 s" failures={[{ name: "errors on eof", message: "Expected error, got undefined" }]} />
          </Demo>
          <Demo title="RemoteConnection" hint="Connect and disconnect">
            <RemoteConnection hosts={remotes} onConnect={(h) => setRemotes((r) => r.map((x) => (x.id === h.id ? { ...x, status: "connected" } : x)))} onDisconnect={(h) => setRemotes((r) => r.map((x) => (x.id === h.id ? { ...x, status: "offline" } : x)))} />
          </Demo>
          <Demo title="CollaborationPanel">
            <CollaborationPanel people={[{ id: "a", name: "Ada", color: "#f472b6", file: "main.ts", line: 4 }, { id: "b", name: "Lin", color: "#34d399" }]} />
          </Demo>
          <Demo title="DockerExplorer">
            <DockerExplorer containers={[{ id: "c1", name: "postgres", image: "postgres:16", state: "running" }, { id: "c2", name: "redis", image: "redis:7", state: "stopped" }]} onToggle={() => {}} />
          </Demo>
          <Demo title="SQLQueryEditor" hint="Returns demo rows" wide>
            <SQLQueryEditor onRun={() => ({ columns: ["id", "name"], rows: [{ id: 1, name: "Ada" }, { id: 2, name: "Lin" }] })} />
          </Demo>
          <Demo title="BrowserPreview" wide>
            <BrowserPreview initialUrl="/favicon.svg" className="h-72" />
          </Demo>
        </DemoGrid>
      </TabsContent>
    </Tabs>
  );
}

const LINE_SAMPLE = "import { sum } from './utils';\n\nexport function greet(name: string) {\n  return `Hello, ${name}`;\n}\n\nconsole.log(greet('world'), sum(1, 2));\nconsole.log(missing);\n";

function LineNumbersExample() {
  const [mode, setMode] = useState<LineNumberMode>("absolute");
  const [caret, setCaret] = useState(1);
  const [text, setText] = useState(LINE_SAMPLE);
  const [breakpoints, setBreakpoints] = useState<number[]>([3]);
  const lineCount = text.split("\n").length;
  const markers: Partial<Record<number, LineMarker>> = {};
  for (const b of breakpoints) markers[b] = "breakpoint";
  const errLine = text.split("\n").findIndex((l) => l.includes("missing")) + 1;
  if (errLine > 0) markers[errLine] = "error";
  return (
    <div className="grid gap-4 rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <ToggleGroup value={[mode]} onValueChange={(v: string[]) => v[0] && setMode(v[0] as LineNumberMode)} variant="outline" size="sm">
          <ToggleGroupItem value="absolute" aria-label="Absolute numbers">Absolute</ToggleGroupItem>
          <ToggleGroupItem value="relative" aria-label="Relative numbers">Relative</ToggleGroupItem>
        </ToggleGroup>
        <span className="text-xs text-muted-foreground">Click a line number to toggle a breakpoint. Caret on line {caret}.</span>
      </div>
      <div className="flex h-64 overflow-hidden rounded-md border">
        <CodeEditor
          value={text}
          onChange={setText}
          language="ts"
          lineNumberMode={mode}
          gutterMarkers={markers}
          onGutterClick={(line) => setBreakpoints((b) => (b.includes(line) ? b.filter((x) => x !== line) : [...b, line]))}
          onCursorChange={(p) => setCaret(p.line)}
        />
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>{lineCount} lines</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-red-500" /> breakpoint or error</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-amber-400" /> warning</span>
      </div>
      <div className="flex h-40 overflow-hidden rounded-md border">
        <LineNumbers lineCount={8} activeLine={3} mode="relative" markers={{ 2: "added", 5: "modified", 7: "removed" }} />
        <div className="p-2 text-xs text-muted-foreground">Standalone gutter. Relative mode, with the line 3 caret, shows 1 above and 2 below as distances.</div>
      </div>
    </div>
  );
}

const MINIMAP_SAMPLE = Array.from({ length: 160 }, (_, i) => {
  const n = i + 1;
  if (n % 12 === 0) return "";
  if (n % 7 === 0) return `// section ${Math.ceil(n / 12)}: ${"notes ".repeat((n % 4) + 1).trim()}`;
  if (n % 5 === 0) return `  return items.map((x) => x * ${n}).filter(Boolean);`;
  return `const value${n} = compute(${n}, "label-${n}");`;
}).join("\n");

function MinimapExample() {
  const [text, setText] = useState(MINIMAP_SAMPLE);
  const [caret, setCaret] = useState(1);
  return (
    <div className="grid gap-3 rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>{text.split("\n").length} lines. Drag the slider or click the minimap to scroll. Caret on line {caret}.</span>
      </div>
      <div className="flex h-72 overflow-hidden rounded-md border">
        <CodeEditor
          value={text}
          onChange={setText}
          language="ts"
          minimap
          onCursorChange={(p) => setCaret(p.line)}
        />
      </div>
    </div>
  );
}

const FOLD_SAMPLE = `export function loadUsers(api, options) {
  const cache = new Map();
  if (options.cache) {
    for (const key of options.keys) {
      cache.set(key, api.read(key));
    }
  }
  return {
    get(id) {
      if (cache.has(id)) {
        return cache.get(id);
      }
      return api.fetch(id);
    },
    size() {
      return cache.size;
    },
  };
}

export const version = "1.0.0";`;

function FoldingExample() {
  const [text, setText] = useState(FOLD_SAMPLE);
  return (
    <div className="grid gap-3 rounded-lg border bg-card p-4">
      <div className="text-xs text-muted-foreground">
        Click a chevron in the gutter to fold a block. Folded text is read-only; unfold to edit.
      </div>
      <div className="flex h-72 overflow-hidden rounded-md border">
        <CodeEditor value={text} onChange={setText} language="ts" folding />
      </div>
    </div>
  );
}

const COMPLETION_SAMPLE = `const invoiceTotal = items.reduce((sum, item) => sum + item.price, 0);
const invoiceDate = new Date();
const invoiceNumber = nextNumber(invoiceDate);

`;

const TS_KEYWORDS = ["const", "let", "function", "return", "import", "export", "interface", "type", "await", "async"];

function AutocompleteExample() {
  const [text, setText] = useState(COMPLETION_SAMPLE);
  return (
    <div className="grid gap-3 rounded-lg border bg-card p-4">
      <div className="text-xs text-muted-foreground">
        Type “inv” at the end and suggestions appear. Arrow keys move, Enter or Tab accepts, Escape closes. Ctrl+Space opens the list.
      </div>
      <div className="flex h-72 overflow-hidden rounded-md border">
        <CodeEditor value={text} onChange={setText} language="ts" autocomplete completions={TS_KEYWORDS} />
      </div>
    </div>
  );
}

const INTELLI_SAMPLE = `type Invoice = { id: string; total: number; items: string[] };

function formatInvoice(invoice: Invoice, currency = "USD"): string {
  return invoice.id + " " + invoice.total.toFixed(2) + " " + currency;
}

const invoice: Invoice = { id: "A-1", total: 42, items: [] };
formatInvoice(invoice, "EUR");
const count: number = "three";
invoice.`;

function IntelliSenseExample() {
  const [text, setText] = useState(INTELLI_SAMPLE);
  return (
    <div className="grid gap-3 rounded-lg border bg-card p-4">
      <div className="text-xs text-muted-foreground">
        Hover a name for its type. Type a call such as formatInvoice( to see its signature. At the end, type a dot after invoice for its members. The TypeScript library loads on first use.
      </div>
      <div className="flex h-72 overflow-hidden rounded-md border">
        <CodeEditor value={text} onChange={setText} language="ts" intellisense autocomplete />
      </div>
    </div>
  );
}

const MULTI_DOCS: EditorDocument[] = [
  {
    id: "src/math.ts",
    title: "math.ts",
    content: `export function add(a: number, b: number): number {
  return a + b;
}

export const PI = 3.14;
`,
  },
  {
    id: "src/main.ts",
    title: "main.ts",
    content: `import { add, PI } from "./math";
import clsx from "clsx";

const total = add(1, 2);
const label: string = add(total, PI);
const klass: string = clsx("row", { active: total > 2 });
console.log(total, label, klass);
`,
  },
];

function MultiFileExample() {
  return (
    <div className="grid gap-3 rounded-lg border bg-card p-4">
      <div className="text-xs text-muted-foreground">
        main.ts imports from math.ts. Hover add to see its type from the other file. The squiggle on label is a type error that needs math.ts to check.
      </div>
      <div className="flex h-80 overflow-hidden rounded-md border">
        <TabGroups
          documents={MULTI_DOCS}
          initialOpenIds={["src/main.ts", "src/math.ts"]}
          editor={{ intellisense: true, autocomplete: true, completions: TS_KEYWORDS }}
        />
      </div>
    </div>
  );
}

function CrossGroupExample() {
  const [project, setProject] = useState<"workspace" | "group">("workspace");
  return (
    <div className="grid gap-3 rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <ToggleGroup value={[project]} onValueChange={(v: string[]) => v[0] && setProject(v[0] as "workspace" | "group")} variant="outline" size="sm">
          <ToggleGroupItem value="workspace" aria-label="Workspace project">Workspace</ToggleGroupItem>
          <ToggleGroupItem value="group" aria-label="Per-group project">Per group</ToggleGroupItem>
        </ToggleGroup>
        <span className="text-xs text-muted-foreground">
          {project === "workspace"
            ? "One project: main.ts resolves ./math from the right group."
            : "Per group: main.ts cannot see math.ts in the other group, so its import fails."}
        </span>
      </div>
      <div className="flex h-80 overflow-hidden rounded-md border">
        <TabGroups
          documents={MULTI_DOCS}
          initialGroups={[["src/main.ts"], ["src/math.ts"]]}
          editor={{ intellisense: true, project }}
        />
      </div>
    </div>
  );
}

const SECTIONS: SectionDoc[] = [
  {
    id: "split-pane",
    title: "SplitPane",
    summary:
      "Two panes separated by a draggable divider. Stack them with direction=\"vertical\". Focus the divider and use the arrow keys; double-click it to restore the starting size.",
    props: [
      { name: "direction", type: "\"horizontal\" | \"vertical\"", description: "Side by side (default) or stacked." },
      { name: "initialSize", type: "number", description: "Starting size in px of the first pane. Default 240." },
      { name: "minSize", type: "number", description: "Smallest size in px for either pane. Default 80." },
      { name: "keyboardStep", type: "number", description: "Px per arrow-key press. Default 16." },
      { name: "children", type: "[ReactNode, ReactNode]", description: "Exactly two panes." },
    ],
    example: <SplitPaneExample />,
  },
  {
    id: "tab-bar",
    title: "TabBar",
    summary:
      "A row of open-file tabs. Drag tabs to reorder them. Tabs can be closed, previewed (italic, replaced by the next preview) and pinned with a double-click.",
    props: [
      { name: "tabs", type: "EditorTab[]", description: "{ id, title, dirty?, preview? } for each open tab." },
      { name: "activeId", type: "string | null", description: "The selected tab's id." },
      { name: "onSelect", type: "(id) => void", description: "Called when a tab is clicked." },
      { name: "onClose", type: "(id) => void", description: "Optional. Shows the close button." },
      { name: "onPin", type: "(id) => void", description: "Optional. Double-click keeps a preview tab open." },
      { name: "onMoveTab", type: "(payload, toIndex) => void", description: "Optional. Enables drag-to-reorder and drops from other groups." },
    ],
    example: <TabBarExample />,
  },
  {
    id: "tab-groups",
    title: "TabGroups",
    summary:
      "Editor groups. Click a file in the explorer to preview it, double-click a tab to pin it, drag tabs to reorder or move them, and drop a tab on the left or right edge of a group to split the editor.",
    props: [
      { name: "documents", type: "EditorDocument[]", description: "{ id, title, content } for each file." },
      { name: "initialOpenIds", type: "string[]", description: "Files open at first, in the first group." },
      { name: "open", type: "OpenRequest | null", description: "{ docId, preview?, line?, nonce }. Change nonce to open a file from outside." },
      { name: "onChange", type: "(docId, content) => void", description: "Called on every edit." },
      { name: "onActiveChange", type: "(docId | null) => void", description: "Called when the focused file changes." },
      { name: "onCursorChange", type: "(docId, position) => void", description: "Called when the caret moves." },
      { name: "editor", type: "EditorOptions", description: "tabSize, fontSize, lineNumbers, activeLine, lineNumberMode, minimap, folding, autocomplete and completions for every group." },
    ],
    example: <TabGroupsExample />,
  },
  {
    id: "file-tree",
    title: "FileTree",
    summary:
      "A nested explorer with three node types: folder (expands on click), file, and symlink. Use the arrow keys to move between rows, Right to open a folder and Left to close it.",
    props: [
      { name: "nodes", type: "FileNode[]", description: "The top-level entries." },
      { name: "selectedPath", type: "string | null", description: "Path of the highlighted entry." },
      { name: "onSelect", type: "(node) => void", description: "Called for files and symlinks." },
      { name: "FileNode.type", type: "\"folder\" | \"file\" | \"symlink\"", description: "Optional. Defaults from children." },
      { name: "variant", type: "\"default\" | \"compact\" | \"boxed\"", description: "Visual style. Default \"default\"." },
      { name: "defaultExpanded", type: "boolean", description: "Start every folder open. Default false." },
    ],
    example: (
      <>
        <FileTreeExample />
        <h3>Nested</h3>
        <NestedTreeExample />
      </>
    ),
  },
  {
    id: "code-editor",
    title: "CodeEditor",
    summary:
      "A code editor with a line-number gutter, syntax highlighting, and an active-line highlight. Tab and Shift+Tab indent and outdent, Enter keeps indentation, and Ctrl/Cmd+S saves.",
    props: [
      { name: "value", type: "string", description: "The text in the editor." },
      { name: "onChange", type: "(value) => void", description: "Called on every edit." },
      { name: "language", type: "\"ts\" | \"js\" | \"json\" | \"md\" | \"plain\"", description: "Syntax colors. Default plain." },
      { name: "onSave", type: "(value) => void", description: "Called on Ctrl/Cmd+S." },
      { name: "onCursorChange", type: "(position) => void", description: "Line, column and selection size." },
      { name: "revealLine", type: "{ line, nonce }", description: "Move the caret to a line." },
      { name: "readOnly", type: "boolean", description: "Disables editing. Default false." },
      { name: "tabSize", type: "number", description: "Spaces inserted by Tab. Default 2." },
      { name: "fontSize", type: "number", description: "Font size in px. Default 13." },
      { name: "lineNumbers", type: "boolean", description: "Show the gutter. Default true." },
      { name: "activeLine", type: "boolean", description: "Highlight the caret's line. Default true." },
    ],
    example: <CodeEditorExample />,
  },
  {
    id: "terminal",
    title: "Terminal",
    summary:
      "An output log with a command input. Up and Down recall earlier commands, and Ctrl+L clears the output. It does not run anything itself: your onCommand does.",
    props: [
      { name: "lines", type: "TerminalLine[]", description: "The output so far. Kind is input, output or error." },
      { name: "onCommand", type: "(command) => void", description: "Called with the text on Enter." },
      { name: "onClear", type: "() => void", description: "Optional. Called on Ctrl+L." },
      { name: "prompt", type: "string", description: "Prompt symbol. Default \"$\"." },
    ],
    example: <TerminalExample />,
  },
  {
    id: "status-bar",
    title: "StatusBar",
    summary:
      "A thin footer for status text. Items align left by default; set align=\"right\" to move one to the right.",
    props: [{ name: "items", type: "StatusItem[]", description: "{ id, label, align? } for each item." }],
    example: <StatusBarExample />,
  },
  {
    id: "overlays",
    title: "Modal and Drawer",
    summary:
      "Popups. A Modal is a centered dialog; a Drawer slides in from a side. Both close on Escape or a click outside, trap Tab inside while open, and return focus when they close.",
    props: [
      { name: "open", type: "boolean", description: "Whether the popup is showing." },
      { name: "onClose", type: "() => void", description: "Escape, the close button, or a click outside." },
      { name: "title", type: "string", description: "Heading shown in the popup." },
      { name: "width", type: "number", description: "Modal width in px. Default 440." },
      { name: "side", type: "\"left\" | \"right\"", description: "Drawer edge. Default right." },
    ],
    example: <OverlayExample />,
  },
  {
    id: "command-palette",
    title: "CommandPalette",
    summary:
      "A search box over a list of commands. Matching is fuzzy: letters must appear in order, and word starts score higher. Ctrl+Shift+P opens it in the full IDE; Ctrl+P opens it as a file picker.",
    props: [
      { name: "open", type: "boolean", description: "Whether the palette is showing." },
      { name: "onClose", type: "() => void", description: "Called after a command runs, or on Escape." },
      { name: "items", type: "PaletteItem[]", description: "{ id, label, hint?, run } for each command." },
      { name: "placeholder", type: "string", description: "Search box placeholder." },
      { name: "title", type: "string", description: "Dialog title. Default \"Command palette\"." },
    ],
    example: <CommandPaletteExample />,
  },
  {
    id: "search",
    title: "SearchPanel",
    summary:
      "Find text across every document. Results are grouped by file; match case and regex are toggles. Clicking a result opens the file at that line.",
    props: [
      { name: "documents", type: "SearchDocument[]", description: "{ id, title, content } to search." },
      { name: "onOpenMatch", type: "(docId, line) => void", description: "Called when a result is clicked." },
      { name: "maxResults", type: "number", description: "Stop after this many results. Default 200." },
    ],
    example: <SearchPanelExample />,
  },
  {
    id: "settings",
    title: "Settings",
    summary:
      "Editor settings in four layouts: a side drawer, a popup, a side-navigation dialog, and a full-page view scaled to 75%. Sections cover appearance, editor, the AI assistant (model, creativity, system prompt) and account. Everything is saved in this browser.",
    props: [
      { name: "SettingsProvider", type: "component", description: "Wrap the app once. Saves changes to local storage." },
      { name: "useSettings()", type: "hook", description: "Returns { settings, update(patch), reset() }." },
      { name: "SettingsDrawer", type: "component", description: "Side drawer layout. Takes open and onClose." },
      { name: "SettingsDialog", type: "component", description: "Takes layout: \"popup\" | \"sidenav\" | \"fullpage\", plus account, onSignIn and onSignOut." },
      { name: "AI_MODELS", type: "constant", description: "The model choices offered in the AI section." },
    ],
    example: <SettingsExample />,
  },
  {
    id: "login",
    title: "LoginDialog",
    summary:
      "Sign-in with optional provider buttons (GitHub, Google and so on) above an email form. It switches between sign-in and create-account, validates input, and shows errors. It can sit in a dialog or fill a page. It sends nothing itself: your onSubmit and provider run functions decide what happens.",
    props: [
      { name: "open", type: "boolean", description: "Whether the dialog or page is showing." },
      { name: "variant", type: "\"modal\" | \"page\"", description: "Dialog over the page, or a card that fills its container. Default modal." },
      { name: "providers", type: "AuthProvider[]", description: "{ id, label, icon?, run } buttons above the form." },
      { name: "onSubmit", type: "(values) => Promise<void> | void", description: "Receives { email, password, name?, mode }. Throw an Error to show its message." },
      { name: "defaultMode / allowSignUp", type: "\"sign-in\" | \"sign-up\" / boolean", description: "Starting mode, and whether the switch link shows." },
      { name: "minPasswordLength", type: "number", description: "Checked before onSubmit. Default 8." },
    ],
    example: <LoginExample />,
  },
  {
    id: "menus",
    title: "Dropdown and MenuBar",
    summary:
      "A button that opens a menu of actions. MenuBar lays several of them out in a row, like File, Edit and View. Items can have icons, shortcut hints, check marks, separators, disabled and danger states.",
    props: [
      { name: "label", type: "ReactNode", description: "Text or icon on the trigger." },
      { name: "items", type: "MenuItem[]", description: "{ id, label, hint?, icon?, disabled?, danger?, checked?, separator?, run? }." },
      { name: "align", type: "\"left\" | \"right\"", description: "Which edge the menu lines up with. Default left." },
      { name: "MenuBar menus", type: "{ id, label, items }[]", description: "The row of menus at the top of an IDE." },
    ],
    example: <MenuExample />,
  },
  {
    id: "import",
    title: "ImportDialog",
    summary:
      "Pick files from disk or drop them on the dialog, review the list, then import. Each file is read as text in the browser. Nothing is uploaded.",
    props: [
      { name: "open", type: "boolean", description: "Whether the dialog is showing." },
      { name: "onImport", type: "(files: { name, content }[]) => void", description: "Receives the text of each chosen file." },
      { name: "accept", type: "string", description: "File types to accept. Default common text and code files." },
      { name: "maxBytes", type: "number", description: "Largest file accepted. Default 1 MB." },
    ],
    example: <ImportExample />,
  },
  {
    id: "ai",
    title: "AiPanel",
    summary:
      "A chat panel for an assistant. It shows the conversation and sends each prompt to the onAsk function you pass in. Nothing here calls a model by itself. Use the AI settings to choose the model and temperature.",
    props: [
      { name: "onAsk", type: "(prompt) => Promise<string>", description: "Sends one prompt and returns the reply. Throw to show an error." },
      { name: "request", type: "{ prompt, nonce } | null", description: "A prompt to send from outside, such as an AI menu item. Change nonce to resend." },
      { name: "contextLabel", type: "string | null", description: "Shown above the chat, for example the open file." },
      { name: "modelLabel", type: "string", description: "Model name in the header." },
      { name: "onClose", type: "() => void", description: "Called by the close button." },
    ],
    example: <AiExample />,
  },
  {
    id: "ide",
    title: "Full IDE",
    summary:
      "Everything together: an activity bar, an explorer or search sidebar, split editor groups, a terminal, a command palette, settings, and a sign-in dialog. Try Ctrl+Shift+P, Ctrl+P, Ctrl+Shift+F, Ctrl+, and Ctrl+`.",
    props: [
      {
        name: "Composes",
        type: "SplitPane, FileTree, SearchPanel, TabGroups, Terminal, StatusBar, CommandPalette, SettingsDrawer, LoginDialog",
        description: "Wired so the explorer and search open files, the status bar follows the caret, and the palette runs the same commands as the buttons.",
      },
    ],
    example: <FullIdeExample />,
  },
  {
    id: "primitives",
    title: "Primitives",
    summary:
      "The basic building blocks: IconButton, Spinner, Text, Badge, Kbd, Skeleton, Avatar, ProgressBar, and form fields for Select, Switch, Radio, and Slider. Each control has a visible label or an accessible name.",
    props: [
      { name: "IconButton", type: "{ icon, label, variant?, size?, tooltip? }", description: "Icon-only action. The label is required and becomes the tooltip and accessible name." },
      { name: "Spinner", type: "{ size?: sm | md | lg, label? }", description: "Indeterminate loading indicator with screen-reader text." },
      { name: "Text", type: "{ variant?: body | muted | small | caption | code }", description: "Consistent type scale." },
      { name: "SelectField", type: "{ label, options, value, onValueChange }", description: "Labelled dropdown selection." },
      { name: "SwitchField", type: "{ label, checked, onCheckedChange }", description: "Labelled on/off toggle for settings." },
      { name: "RadioField", type: "{ label, options, value, onValueChange }", description: "Single choice shown as radio buttons." },
      { name: "SliderField", type: "{ label, value, onValueChange, min?, max?, step? }", description: "Numeric setting with a slider." },
      { name: "ProgressBar", type: "{ value, max?, label? }", description: "Determinate task progress." },
      { name: "UserAvatar", type: "{ name, src?, size? }", description: "Photo, or initials when there is no photo." },
      { name: "Badge, Kbd, Skeleton", type: "shadcn primitives", description: "Status labels, keyboard keys, and loading placeholders." },
    ],
    example: <PrimitivesExample />,
  },
  {
    id: "level-2",
    title: "Interactive",
    summary:
      "Search, tree, list, table, color, shortcut, combobox, sections, breadcrumbs, context menu, confirm dialog, toasts, and the empty and error states. Click, type, and arrow-key through the live example.",
    props: [
      { name: "SearchInput", type: "{ value, onValueChange, label?, filter? }", description: "Search box with an icon, clear button and Escape to clear." },
      { name: "TreeView", type: "{ nodes, selectedId?, onSelect?, label, defaultExpandedIds? }", description: "Hierarchy with arrow-key navigation (Right and Left expand and collapse)." },
      { name: "ListView", type: "{ items, selectedId?, onSelect?, label, virtual?, height? }", description: "Selectable list that draws only visible rows, so it stays fast with thousands of items." },
      { name: "DataTable", type: "{ columns, rows, rowKey, selectable?, onRowClick? }", description: "Sortable table with row selection and custom cells." },
      { name: "ColorPicker", type: "{ value, onValueChange, label, swatches? }", description: "Color well, hex field, and preset swatches." },
      { name: "ShortcutRecorder", type: "{ value, onValueChange, label }", description: "Click, then press keys to record a shortcut. Escape cancels, Backspace clears." },
      { name: "ComboboxField", type: "{ label, options, value, onValueChange }", description: "Type to filter a long list of options." },
      { name: "ConfirmDialog", type: "{ open, onOpenChange, title, description, destructive?, onConfirm }", description: "Question that must be answered before an action runs." },
      { name: "ActionContextMenu", type: "{ actions, children }", description: "Right-click actions from a simple list." },
      { name: "Sections", type: "{ sections, defaultOpen?, multiple? }", description: "Collapsible sections." },
      { name: "PathBreadcrumbs", type: "{ segments, onNavigate? }", description: "Clickable path segments." },
      { name: "toast, Toaster", type: "sonner", description: "Temporary notifications. Mount Toaster once, then call toast.success, toast.error or toast." },
      { name: "EmptyState, ErrorState", type: "{ title, description?, action? } / { message, onRetry?, details? }", description: "What to show when a panel is empty or something failed, with a next step." },
      { name: "Popover, Accordion, Table, Tabs, ToggleGroup", type: "shadcn primitives", description: "Re-exported from the shadcn/ui components in src/components/ui." },
    ],
    example: <Level2Example />,
  },
  {
    id: "level-3",
    title: "Layout",
    summary:
      "IDE shell pieces: Workbench (the frame), TitleBar, ActivityBar, Toolbar, Sidebar, Panel and DockPanel, FloatingPanel, TabOverflow, WelcomeScreen, WorkspaceSwitcher, and NotificationCenter. Each region is optional, so you can leave out what an app does not need.",
    props: [
      { name: "Workbench", type: "{ titleBar?, activityBar?, sidebar?, panel?, statusBar?, secondarySidebar?, children }", description: "Places the regions around the editor. Missing regions are not drawn." },
      { name: "TitleBar", type: "{ title, project?, leading?, trailing? }", description: "Window title bar with slots at each end." },
      { name: "ActivityBar", type: "{ items, bottomItems?, activeId, onSelect }", description: "Icon navigation with optional count badges." },
      { name: "Toolbar", type: "{ actions, align? }", description: "Row of icon actions; a \"separator\" entry adds a divider." },
      { name: "Sidebar, PanelHeader", type: "{ title, actions?, children } / { title, actions?, onClose? }", description: "Titled regions with an action slot." },
      { name: "Panel, DockPanel", type: "{ title, dock?, onDock?, onClose? }", description: "Tool area that can move between the bottom and the sides." },
      { name: "FloatingPanel", type: "{ title, initialX?, initialY?, width?, height? }", description: "Tool window dragged by its header." },
      { name: "TabOverflow", type: "{ hidden, activeId, onSelect }", description: "Menu that lists tabs scrolled out of view. Renders nothing when there are none." },
      { name: "WelcomeScreen", type: "{ appName, actions, recent?, onOpenRecent? }", description: "Start page with actions and recent projects." },
      { name: "WorkspaceSwitcher", type: "{ workspaces, activeId, onSwitch, onNew? }", description: "Dropdown to change project." },
      { name: "NotificationCenter, NotificationBell", type: "{ notifications, open, onOpenChange, onDismiss, onClearAll } / { count, onClick }", description: "Side list of messages with dismiss and clear all, plus a bell with an unread count." },
    ],
    example: <Level3Example />,
  },
  {
    id: "level-4",
    title: "Developer tools",
    summary:
      "Components for the editing and debugging tools: explorer and file icons, find and replace, search results, outline and symbol picker, diagnostics, terminal tabs and output, task runner, debug console, breakpoints, call stack, variables and watches, plus viewers for JSON, hex, Markdown, logs, images, and line diffs.",
    props: [
      { name: "FileExplorer", type: "{ entries, selectedPath?, onOpen?, defaultExpandedPaths? }", description: "Project tree with file icons. Folders expand; files open." },
      { name: "FileIcon, FileTreeItem", type: "{ name, kind } / { name, kind, status?, selected? }", description: "Icon chosen from the file extension, and a row with a git status dot." },
      { name: "FindReplace", type: "{ text, onReplace, onFocusMatch? }", description: "Find, replace one, or replace all inside a text. Enter moves to the next match." },
      { name: "SearchResult", type: "{ file, line, lineText, range, onOpen? }", description: "A search hit with the match highlighted." },
      { name: "OutlineView, SymbolPicker", type: "{ symbols, onSelect? } / { symbols, onPick }", description: "Symbols in a file as a tree, and a type-to-jump picker." },
      { name: "DiagnosticsPanel, DiagnosticItem", type: "{ diagnostics, onOpen? }", description: "Errors and warnings with counts." },
      { name: "TerminalTabs, TerminalOutput", type: "{ sessions, activeId, onSelect, onNew?, onClose? } / { text }", description: "Shell session tabs, and output with ANSI colors." },
      { name: "OutputPanel", type: "{ channels }", description: "Output by channel, such as Build or Log." },
      { name: "TaskRunner", type: "{ tasks, states, onRun, onStop? }", description: "Run project tasks and show each state." },
      { name: "DebugConsole", type: "{ lines, onEvaluate }", description: "Expression input with history on ArrowUp." },
      { name: "BreakpointList, CallStack", type: "{ breakpoints, onToggle, onRemove } / { frames, activeId?, onSelect? }", description: "Breakpoints you can toggle and remove, and the frames while paused." },
      { name: "VariableInspector, WatchExpression", type: "{ variables } / { watches, onAdd, onRemove }", description: "Variables as a JSON tree, and watched expressions." },
      { name: "JSONViewer, HexViewer", type: "{ value } / { bytes }", description: "Collapsible JSON, and offset, hex and ASCII columns." },
      { name: "MarkdownPreview", type: "{ source }", description: "Headings, lists, code, emphasis, and links. Text is escaped, never raw HTML." },
      { name: "LogViewer", type: "{ entries }", description: "Log lines filtered by level and text." },
      { name: "DiffEditor", type: "{ original, modified }", description: "Line diff with added and removed lines highlighted." },
      { name: "ImagePreview", type: "{ src, alt }", description: "Image with a zoom control and its pixel size." },
    ],
    example: <Level4Example />,
  },
  {
    id: "level-5",
    title: "Git, AI and pro tools",
    summary:
      "Source control (changes, commits, branches, stashes, conflicts, graph, blame), AI and agent pieces (chat, composer, model picker, context, review, tasks, tool calls, permissions, usage, MCP), and professional tools (extensions, settings, themes, keybindings, API client, environments, ports, performance, tests, remote, collaboration, database, Docker, browser preview). All of them take data and callbacks, so you connect them to your own backend.",
    props: [
      { name: "SourceControlPanel", type: "{ branch, changes, onToggleStaged, onCommit, commits }", description: "Full source-control sidebar in one component." },
      { name: "GitChangesList, CommitInput, CommitHistory", type: "{ changes, onToggleStaged? } / { stagedCount, onCommit } / { commits, onSelect? }", description: "Changed files grouped by staged state, a commit box, and the history." },
      { name: "GitGraph", type: "{ commits: { id, message, lane, parents }[] }", description: "Commit lanes drawn as SVG." },
      { name: "BranchPicker, StashManager, MergeConflictEditor", type: "{ branches, current, onCheckout, onCreate? } / { stashes, onApply, onDrop } / { conflicts, onResolve }", description: "Switch and create branches, apply or drop stashes, and resolve conflicts." },
      { name: "ChatMessage, ChatComposer, CodeBlock", type: "{ role, children } / { onSend, attachments?, footer? } / { code, onApply? }", description: "Conversation messages, prompt box with attachments, and code with Apply." },
      { name: "ModelSelector, ContextPicker, TokenUsageIndicator", type: "{ models, value, onValueChange } / { items, onPick } / { used, limit }", description: "Choose a model, attach files and symbols, and show context use." },
      { name: "ChangeReview, InlineDiff", type: "{ changes, onDecide } / { original, modified }", description: "Accept or reject proposed edits, file by file." },
      { name: "AgentTaskList, AgentTimeline, ToolCallCard", type: "{ tasks } / { events } / { name, input, output?, status }", description: "What the agent is doing, when, and which tools it ran." },
      { name: "PermissionDialog", type: "{ open, action, target, onAllow, onDeny }", description: "Asks before a sensitive action runs." },
      { name: "CheckpointManager, ConversationHistory, MCPServerManager", type: "{ checkpoints, onRestore } / { conversations, onOpen } / { servers, onToggle }", description: "Restore earlier states, reopen past conversations, and switch MCP servers." },
      { name: "SettingsEditor, ThemeEditor, KeybindingEditor", type: "{ settings, onChange } / { tokens, onChange } / { bindings, onChange }", description: "Visual settings, theme colors with a preview, and shortcut editing." },
      { name: "ExtensionMarketplace, ExtensionManager, ExtensionCard", type: "{ extensions, onInstall } / { extensions, onToggle }", description: "Search and install extensions, and enable or disable them." },
      { name: "APIClient, ResponseViewer", type: "{ onSend } / { response }", description: "Send HTTP requests and inspect the JSON response." },
      { name: "EnvironmentManager, PortManager, PerformanceMonitor", type: "{ vars, onChange } / { ports, onToggle? } / { cpu, memory, history }", description: "Environment variables, listening ports, and CPU and memory history." },
      { name: "TestExplorer, TestResultViewer", type: "{ tests, onSelect?, onRun? } / { passed, failed, skipped, failures? }", description: "Test tree with states, and a result summary with failure messages." },
      { name: "RemoteConnection, CollaborationPanel, RemoteCursor", type: "{ hosts, onConnect, onDisconnect } / { people } / { name, color, top, left }", description: "SSH hosts, people working in the file, and a collaborator's caret." },
      { name: "DatabaseExplorer, SQLQueryEditor, DockerExplorer, BrowserPreview", type: "{ tables } / { onRun(sql) } / { containers, onToggle } / { initialUrl }", description: "Tables, a query editor with results, containers, and an embedded page with a URL bar." },
    ],
    example: <Level5Example />,
  },
  {
    id: "line-numbers",
    title: "LineNumbers",
    summary:
      "The gutter beside a code editor. It shows absolute or relative numbers, a marker dot per line (breakpoints, errors, warnings, added, modified, or removed lines), and calls back when a line is clicked. CodeEditor uses it, so set lineNumberMode, gutterMarkers and onGutterClick there.",
    props: [
      { name: "lineCount, activeLine", type: "number", description: "Lines in the document, and the caret line (1-based)." },
      { name: "mode", type: "\"absolute\" | \"relative\"", description: "Relative numbers count the distance from the active line, except the active line itself." },
      { name: "markers", type: "Partial<Record<number, LineMarker>>", description: "Dots by line. LineMarker is breakpoint, error, warning, added, modified or removed." },
      { name: "onLineClick", type: "(line) => void", description: "Called with the 1-based line when the gutter is clicked." },
      { name: "CodeEditor: lineNumberMode, gutterMarkers, onGutterClick", type: "same types as above", description: "The editor passes these through and keeps the gutter scrolled with the text." },
      { name: "lineNumberMode helper", type: "lineNumberLabel(line, active, mode)", description: "The label for one line, for your own gutter." },
    ],
    example: <LineNumbersExample />,
  },
  {
    id: "minimap",
    title: "Minimap",
    summary:
      "A narrow overview on the right of the editor. Each line is a thin bar as long as its text, and the slider marks the visible part. Click or drag to scroll. Turn it on with minimap on CodeEditor.",
    props: [
      { name: "value", type: "string", description: "The document. Each line becomes one bar." },
      { name: "scrollFraction, viewFraction", type: "number", description: "Scroll position and visible share, both from 0 to 1. The editor sets these for you." },
      { name: "onScrollTo", type: "(fraction) => void", description: "Called with a 0 to 1 position on click or drag." },
      { name: "CodeEditor: minimap", type: "boolean", description: "Default false. Shows the minimap beside the text." },
    ],
    example: <MinimapExample />,
  },
  {
    id: "code-folding",
    title: "Code folding",
    summary:
      "Collapse blocks by indentation. Each block that has lines under it gets a chevron in the gutter. Folded blocks show a count, and the editor is read-only until you unfold them.",
    props: [
      { name: "CodeEditor: folding", type: "boolean", description: "Default false. Turns on gutter chevrons." },
      { name: "LineNumbers: visibleLines", type: "number[]", description: "Lines to show, when some are folded." },
      { name: "LineNumbers: foldable, folded, onFoldToggle", type: "Set<number>, Set<number>, (line) => void", description: "Start lines that can fold, which are folded, and the click handler." },
      { name: "computeFoldRanges(text, tabSize)", type: "Map<number, number>", description: "Start line to last line of each block, from indentation." },
    ],
    example: <FoldingExample />,
  },
  {
    id: "autocomplete",
    title: "Autocomplete",
    summary:
      "Word suggestions while you type, drawn from the document and from a list of keywords you pass in. Arrow keys move through the list, Enter or Tab accepts, Escape closes, and Ctrl+Space opens it with no word typed yet.",
    props: [
      { name: "CodeEditor: autocomplete", type: "boolean", description: "Default false. Turns on the suggestion list." },
      { name: "CodeEditor: completions", type: "string[]", description: "Keywords to suggest first, before words from the text." },
      { name: "completionsAt(text, caret, extra, options)", type: "Completion | null", description: "The matching words and the range they replace, for your own editor." },
    ],
    example: <AutocompleteExample />,
  },
  {
    id: "intellisense",
    title: "IntelliSense",
    summary:
      "TypeScript and JavaScript support from the real compiler, running in the browser. Completions list members and names with their types, hover shows a type with its JSDoc, and a signature bar shows the call the caret is in. Errors get wavy underlines, a dot in the gutter, and a message on hover. The TypeScript library is loaded the first time this is on.",
    props: [
      { name: "CodeEditor: intellisense", type: "boolean", description: "Default false. Only applies to ts and js files." },
      { name: "TypeScriptSession.create()", type: "Promise<TypeScriptSession>", description: "Loads the compiler once. Shared by every editor." },
      { name: "session.complete / hover / signature / diagnostics", type: "(file, text, offset)", description: "Completions, type info, signature help and errors for your own UI." },
      { name: "Note", type: "install typescript", description: "The package must be installed in the app. It is bundled with the docs site." },
    ],
    example: <IntelliSenseExample />,
  },
  {
    id: "multi-file",
    title: "Multi-file IntelliSense",
    summary:
      "TabGroups uses one TypeScript project for the whole workspace by default, so imports resolve across every group. Set project to \"group\" to give each group its own project, which sees only the files open in it.",
    props: [
      { name: "CodeEditor: fileName", type: "string", description: "Path of this file, such as \"src/main.ts\". Relative imports resolve from it." },
      { name: "CodeEditor: projectFiles", type: "Record<string, string>", description: "Every file keyed by path. TabGroups passes its open contents for you." },
      { name: "TabGroups: editor.intellisense", type: "boolean", description: "Turns intellisense on for every group." },
      { name: "TabGroups: editor.project", type: "\"workspace\" | \"group\"", description: "Default \"workspace\": every document is one project. \"group\": each group has its own project of the files open in it." },
      { name: "Packages", type: "jsDelivr", description: "Imported packages load their .d.ts files from jsDelivr, using the latest version. Package names are sent to jsDelivr; nothing else is. Packages with no types, and offline use, stay unresolved." },
    ],
    example: (
      <>
        <MultiFileExample />
        <h3>Two groups</h3>
        <CrossGroupExample />
      </>
    ),
  },
];

export function Docs() {
  const sections = orderSections(SECTIONS);
  return (
    <DocsFrame sections={sections.map((x) => ({ id: x.id, title: x.title }))}>
      <main className="mx-auto w-full max-w-4xl min-w-0 px-4 pt-8 pb-28 sm:px-6 lg:px-10 lg:pt-10 [&_code]:rounded [&_code]:bg-accent [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12.5px] [&_h3]:text-[11px] [&_h3]:font-semibold [&_h3]:tracking-wider [&_h3]:text-muted-foreground [&_h3]:uppercase">
        <section id="intro" className="scroll-mt-20">
          <Hero />
          <h3 className="mt-10 mb-3">Themes</h3>
          <p className="mb-4 max-w-2xl text-[15px] text-muted-foreground">
            Every component reads its colors from theme variables. Pick a theme here or in the header, and your choice is remembered.
          </p>
          <ThemeGallery />
          <h3 className="mt-10 mb-3">Install and run</h3>
          <pre className="overflow-x-auto rounded-2xl border bg-card/60 px-5 py-4 font-mono text-[13px] leading-relaxed">{`npm install
npm run dev     # docs at http://localhost:5173
npm run build   # typecheck and production build`}</pre>
        </section>

        <div className="mt-16 space-y-16">
          {sections.map((x) => (
            <SectionBlock key={x.id} id={x.id} title={x.title} summary={x.summary} props={x.props}>
              {x.example}
            </SectionBlock>
          ))}
        </div>
      </main>
    </DocsFrame>
  );
}
