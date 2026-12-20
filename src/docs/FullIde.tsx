import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import {
  useContainerWidth,
  AiPanel,
  CommandPalette,
  FileTree,
  IconApple,
  IconExplorer,
  IconGithub,
  IconGoogle,
  IconMicrosoft,
  IconSearch,
  IconSparkle,
  IconTerminal,
  IconGear,
  IconUser,
  IconUpload,
  ImportDialog,
  LoginDialog,
  MenuBar,
  SearchPanel,
  SplitPane,
  StatusBar,
  TabGroups,
  Terminal,
  type AiRequest,
  type AuthProvider,
  type EditorDocument,
  type ImportedFile,
  type LoginValues,
  type MenuBarMenu,
  type OpenRequest,
  type PaletteItem,
  type TerminalLine,
} from "../components";
import { AI_MODELS, SettingsDialog, SettingsDrawer, useSettings, type SettingsLayout } from "../settings";
import { INITIAL_DOCS, TREE } from "./fixtures";

type View = "explorer" | "search" | null;
type SettingsView = "drawer" | SettingsLayout;

let lineSeq = 0;
const outputLine = (text: string, kind: TerminalLine["kind"] = "output"): TerminalLine => ({
  id: lineSeq++,
  text,
  kind,
});

const LANGUAGE_NAMES: Record<string, string> = {
  ts: "TypeScript",
  js: "JavaScript",
  json: "JSON",
  md: "Markdown",
};

function languageName(docId: string | null): string {
  if (!docId) return "Plain Text";
  return LANGUAGE_NAMES[docId.split(".").pop() ?? ""] ?? "Plain Text";
}

const SETTINGS_LABELS: Record<SettingsView, string> = {
  drawer: "Side drawer",
  popup: "Popup",
  sidenav: "Side navigation",
  fullpage: "Full page (75%)",
};

/**
 * A complete editor built from the library: a menu bar, activity bar, explorer
 * or search sidebar, split editor groups, a terminal, an AI assistant panel,
 * a command palette (Ctrl+Shift+P), quick open (Ctrl+P), find in files
 * (Ctrl+Shift+F), settings (Ctrl+,) and sign-in. The AI and sign-in here are
 * demos: nothing is sent anywhere.
 */
export function FullIdeExample() {
  const { settings } = useSettings();
  const [docs, setDocs] = useState<EditorDocument[]>(INITIAL_DOCS);
  const [view, setView] = useState<View>("explorer");
  const [rootRef, rootWidth] = useContainerWidth<HTMLDivElement>();
  // In a narrow space the sidebar and assistant float over the editor instead of sharing the row.
  const compact = rootWidth > 0 && rootWidth < 720;
  const [panelOpen, setPanelOpen] = useState(true);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiRequest, setAiRequest] = useState<AiRequest | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMode, setPaletteMode] = useState<"commands" | "files">("commands");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<SettingsView>("sidenav");
  const [loginOpen, setLoginOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const [activeDoc, setActiveDoc] = useState<string | null>("src/main.ts");
  const [cursor, setCursor] = useState({ line: 1, column: 1, selected: 0 });
  const [notice, setNotice] = useState<string | null>(null);
  const [termLines, setTermLines] = useState<TerminalLine[]>([outputLine("Type help for commands.")]);

  const openDoc = (docId: string, options: { preview?: boolean; line?: number } = {}) => {
    setRequest({ docId, preview: options.preview ?? false, line: options.line, nonce: Math.random() });
  };

  const showSearch = () => setView("search");
  useEffect(() => {
    if (compact) {
      setView(null);
      setAiOpen(false);
    }
  }, [compact]);

  const askAi = (prompt: string) => {
    setAiOpen(true);
    setAiRequest({ prompt, nonce: Math.random() });
  };

  const currentCode = () => docs.find((d) => d.id === activeDoc)?.content ?? "";
  const aiAbout = (task: string) => askAi(`${task}\n\n\`\`\`\n${currentCode()}\n\`\`\``);

  const openSettings = (layout: SettingsView) => {
    setSettingsView(layout);
    setSettingsOpen(true);
  };

  const importFiles = (files: ImportedFile[]) => {
    setDocs((prev) => {
      const next = [...prev];
      for (const f of files) {
        const existing = next.findIndex((d) => d.id === f.name);
        if (existing >= 0) next[existing] = { ...next[existing], content: f.content };
        else next.push({ id: f.name, title: f.name, content: f.content });
      }
      return next;
    });
    setNotice(`Imported ${files.length} file${files.length === 1 ? "" : "s"}`);
    if (files[0]) openDoc(files[0].name);
  };

  const signOut = () => {
    setAccount(null);
    setNotice("Signed out");
  };

  const commands: PaletteItem[] = [
    { id: "explorer", label: "Show explorer", hint: "Ctrl+Shift+E", run: () => setView("explorer") },
    { id: "search", label: "Find in files", hint: "Ctrl+Shift+F", run: showSearch },
    { id: "terminal", label: "Toggle terminal", hint: "Ctrl+`", run: () => setPanelOpen((o) => !o) },
    { id: "ai", label: "Toggle assistant", run: () => setAiOpen((o) => !o) },
    { id: "import", label: "Import files…", run: () => setImportOpen(true) },
    { id: "clear", label: "Clear terminal", run: () => setTermLines([]) },
    { id: "settings", label: "Open settings", hint: "Ctrl+,", run: () => openSettings(settingsView) },
    account
      ? { id: "signout", label: "Sign out", run: signOut }
      : { id: "signin", label: "Sign in", run: () => setLoginOpen(true) },
  ];

  const files: PaletteItem[] = docs.map((d) => ({
    id: d.id,
    label: d.id,
    hint: languageName(d.id),
    run: () => openDoc(d.id),
  }));

  const menus: MenuBarMenu[] = useMemo(
    () => [
      {
        id: "file",
        label: "File",
        items: [
          { id: "import", label: "Import files…", icon: <IconUpload size={14} />, run: () => setImportOpen(true) },
          { id: "save", label: "Save", hint: "Ctrl+S", run: () => setNotice("Saved in this session") },
          { id: "sep1", label: "", separator: true },
          { id: "close", label: "Close panel", run: () => setPanelOpen(false) },
        ],
      },
      {
        id: "edit",
        label: "Edit",
        items: [
          { id: "find", label: "Find in files", hint: "Ctrl+Shift+F", icon: <IconSearch size={14} />, run: showSearch },
          { id: "clear", label: "Clear terminal", run: () => setTermLines([]) },
        ],
      },
      {
        id: "view",
        label: "View",
        items: [
          { id: "explorer", label: "Explorer", icon: <IconExplorer size={14} />, checked: view === "explorer", run: () => setView("explorer") },
          { id: "search", label: "Search", icon: <IconSearch size={14} />, checked: view === "search", run: showSearch },
          { id: "terminal", label: "Terminal", hint: "Ctrl+`", icon: <IconTerminal size={14} />, checked: panelOpen, run: () => setPanelOpen((o) => !o) },
          { id: "assistant", label: "Assistant", icon: <IconSparkle size={14} />, checked: aiOpen, run: () => setAiOpen((o) => !o) },
        ],
      },
      {
        id: "ai",
        label: "AI",
        items: [
          { id: "ask", label: "Ask the assistant", icon: <IconSparkle size={14} />, run: () => setAiOpen(true) },
          { id: "explain", label: "Explain this file", run: () => aiAbout("Explain what this file does.") },
          { id: "fix", label: "Find problems in this file", run: () => aiAbout("List likely bugs or problems in this code.") },
          { id: "tests", label: "Write tests for this file", run: () => aiAbout("Write unit tests for this code.") },
          { id: "docs", label: "Write doc comments", run: () => aiAbout("Add doc comments to this code.") },
          { id: "sep", label: "", separator: true },
          {
            id: "model",
            label: "Model",
            hint: AI_MODELS.find((m) => m.id === settings.ai.model)?.label,
            run: () => openSettings(settingsView),
          },
        ],
      },
      {
        id: "settings",
        label: "Settings",
        items: [
          { id: "open", label: "Open settings", hint: "Ctrl+,", run: () => openSettings(settingsView) },
          { id: "sep", label: "", separator: true },
          ...(["drawer", "popup", "sidenav", "fullpage"] as SettingsView[]).map((layout) => ({
            id: `layout-${layout}`,
            label: `Show as ${SETTINGS_LABELS[layout].toLowerCase()}`,
            checked: settingsView === layout,
            run: () => openSettings(layout),
          })),
        ],
      },
      {
        id: "account",
        label: account ? account : "Account",
        items: account
          ? [{ id: "out", label: "Sign out", danger: true, run: signOut }]
          : [
              { id: "in", label: "Sign in…", icon: <IconUser size={14} />, run: () => setLoginOpen(true) },
            ],
      },
    ],
    // The menus read the current state, so they are rebuilt when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [docs, view, panelOpen, aiOpen, account, settingsView, activeDoc],
  );

  const hotkeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    const key = e.key.toLowerCase();
    if (key === "p" && e.shiftKey) {
      e.preventDefault();
      setPaletteMode("commands");
      setPaletteOpen(true);
    } else if (key === "p") {
      e.preventDefault();
      setPaletteMode("files");
      setPaletteOpen(true);
    } else if (key === "f" && e.shiftKey) {
      e.preventDefault();
      showSearch();
    } else if (key === ",") {
      e.preventDefault();
      openSettings(settingsView);
    } else if (key === "`") {
      e.preventDefault();
      setPanelOpen((o) => !o);
    }
  };

  const runCommand = (command: string) => {
    const [cmd, ...args] = command.split(" ");
    const out = [outputLine(`$ ${command}`, "input")];
    if (cmd === "help") out.push(outputLine("Commands: help, ls, echo <text>, open <file>, clear"));
    else if (cmd === "ls") out.push(outputLine(docs.map((d) => d.id).join("  ")));
    else if (cmd === "echo") out.push(outputLine(args.join(" ")));
    else if (cmd === "open") {
      const target = docs.find((d) => d.id === args.join(" "));
      if (target) {
        openDoc(target.id);
        out.push(outputLine(`opened ${target.id}`));
      } else out.push(outputLine(`no such file: ${args.join(" ")}`, "error"));
    } else out.push(outputLine(`command not found: ${cmd}`, "error"));
    setTermLines((prev) => [...prev, ...out]);
  };

  // Demo only: there is no server. The password is not stored or sent.
  const handleSignIn = async (values: LoginValues) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    setAccount(values.email);
    setNotice(values.mode === "sign-up" ? "Account created (demo)" : "Signed in (demo)");
    setLoginOpen(false);
  };

  const demoProvider = (id: string, label: string, icon: AuthProvider["icon"]): AuthProvider => ({
    id,
    label,
    icon,
    run: async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setAccount(`you@${id}.demo`);
      setNotice(`Signed in with ${label.replace("Continue with ", "")} (demo)`);
      setLoginOpen(false);
    },
  });

  const providers: AuthProvider[] = [
    demoProvider("github", "Continue with GitHub", <IconGithub size={18} />),
    demoProvider("google", "Continue with Google", <IconGoogle size={18} />),
    demoProvider("apple", "Continue with Apple", <IconApple size={18} />),
    demoProvider("microsoft", "Continue with Microsoft", <IconMicrosoft size={18} />),
  ];

  // Demo assistant: no model is connected, so it explains what it would send.
  const demoAsk = async (prompt: string): Promise<string> => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const first = prompt.split("\n")[0];
    return `Demo reply. No model is connected, so nothing was sent.\nWould use: ${settings.ai.model}, temperature ${settings.ai.temperature}.\nYour request: "${first}"`;
  };

  const editors = (
    <TabGroups
      documents={docs}
      initialOpenIds={["src/main.ts"]}
      open={request}
      onActiveChange={setActiveDoc}
      onCursorChange={(_, pos) => setCursor(pos)}
      onChange={(id, content) => setDocs((ds) => ds.map((d) => (d.id === id ? { ...d, content } : d)))}
      editor={{
        tabSize: settings.tabSize,
        fontSize: settings.fontSize,
        lineNumbers: settings.lineNumbers,
        activeLine: settings.activeLine,
      }}
    />
  );

  const main = (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      {panelOpen ? (
        <SplitPane direction="vertical" initialSize={300} minSize={90}>
          <div className="flex h-full min-h-0 flex-1">{editors}</div>
          <Terminal lines={termLines} onCommand={runCommand} onClear={() => setTermLines([])} />
        </SplitPane>
      ) : (
        <div className="flex h-full min-h-0 flex-1">{editors}</div>
      )}
    </div>
  );

  const sidebar = (
    <aside className="flex h-full flex-col overflow-hidden bg-card" aria-label={view === "search" ? "Search" : "Explorer"}>
      <div className="px-3.5 pt-2.5 pb-2 text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">{view === "search" ? "Search" : "Explorer"}</div>
      <div className="min-h-0 flex-1 overflow-auto px-2 pt-1 pb-3">
        {view === "search" ? (
          <SearchPanel documents={docs} onOpenMatch={(docId, line) => openDoc(docId, { line })} />
        ) : (
          <FileTree nodes={TREE} selectedPath={activeDoc} onSelect={(node) => openDoc(node.path, { preview: true })} />
        )}
      </div>
    </aside>
  );

  const aiPanel = aiOpen && (
    <AiPanel
      onAsk={demoAsk}
      onClose={() => setAiOpen(false)}
      request={aiRequest}
      contextLabel={activeDoc}
      modelLabel={AI_MODELS.find((m) => m.id === settings.ai.model)?.label}
    />
  );

  const workArea = compact ? (
    <div className="relative flex min-h-0 min-w-0 flex-1">
      {main}
      {view && <div className="absolute inset-y-0 left-0 z-20 flex w-[min(85%,320px)] flex-col border-r bg-card shadow-pop">{sidebar}</div>}
      {aiPanel && <div className="absolute inset-y-0 right-0 z-20 flex w-[min(92%,360px)] shadow-pop [&>*]:w-full">{aiPanel}</div>}
    </div>
  ) : (
    <div className="flex min-h-0 min-w-0 flex-1">
      {view ? (
        <SplitPane initialSize={210} minSize={140}>
          {sidebar}
          {main}
        </SplitPane>
      ) : (
        main
      )}
      {aiPanel}
    </div>
  );

  const settingsProps = {
    account,
    onSignIn: () => {
      setSettingsOpen(false);
      setLoginOpen(true);
    },
    onSignOut: signOut,
  };

  return (
    <div ref={rootRef} className="flex h-[560px] flex-col overflow-hidden rounded-2xl border bg-background shadow-soft" tabIndex={0} onKeyDown={hotkeys}>
      <MenuBar menus={menus} />
      <div className="flex min-h-0 flex-1">
        <nav className="flex w-14 shrink-0 flex-col items-center gap-1 border-r bg-card py-2" aria-label="Views">
          <button
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-pressed:bg-primary/15 aria-pressed:text-primary"
            aria-pressed={view === "explorer"}
            aria-label="Explorer"
            title="Explorer (Ctrl+Shift+E)"
            onClick={() => setView((v) => (v === "explorer" ? null : "explorer"))}
          >
            <IconExplorer size={20} />
          </button>
          <button
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-pressed:bg-primary/15 aria-pressed:text-primary"
            aria-pressed={view === "search"}
            aria-label="Search"
            title="Search (Ctrl+Shift+F)"
            onClick={() => setView((v) => (v === "search" ? null : "search"))}
          >
            <IconSearch size={20} />
          </button>
          <button
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-pressed:bg-primary/15 aria-pressed:text-primary"
            aria-pressed={panelOpen}
            aria-label="Terminal"
            title="Terminal (Ctrl+`)"
            onClick={() => setPanelOpen((o) => !o)}
          >
            <IconTerminal size={20} />
          </button>
          <button
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-pressed:bg-primary/15 aria-pressed:text-primary"
            aria-pressed={aiOpen}
            aria-label="Assistant"
            title="Assistant"
            onClick={() => setAiOpen((o) => !o)}
          >
            <IconSparkle size={20} />
          </button>

          <div className="flex-1" />

          <button
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-pressed:bg-primary/15 aria-pressed:text-primary"
            aria-label={account ? `Signed in as ${account}. Sign out` : "Sign in"}
            title={account ? `Signed in as ${account}` : "Sign in"}
            onClick={() => (account ? signOut() : setLoginOpen(true))}
          >
            <IconUser size={20} />
          </button>
          <button
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-pressed:bg-primary/15 aria-pressed:text-primary"
            aria-label="Settings"
            title="Settings (Ctrl+,)"
            onClick={() => openSettings(settingsView)}
          >
            <IconGear size={20} />
          </button>
        </nav>

        {workArea}
      </div>

      <StatusBar
        items={[
          { id: "branch", label: "main" },
          { id: "file", label: notice ?? activeDoc ?? "No file open" },
          {
            id: "pos",
            label: `Ln ${cursor.line}, Col ${cursor.column}${cursor.selected ? ` (${cursor.selected} selected)` : ""}`,
            align: "right",
          },
          { id: "spaces", label: `Spaces: ${settings.tabSize}`, align: "right" },
          { id: "lang", label: languageName(activeDoc), align: "right" },
          { id: "account", label: account ? `● ${account}` : "Signed out", align: "right" },
        ]}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={paletteMode === "commands" ? commands : files}
        title={paletteMode === "commands" ? "Command palette" : "Go to file"}
        placeholder={paletteMode === "commands" ? "Type a command…" : "Type a file name…"}
      />

      {settingsView === "drawer" ? (
        <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      ) : (
        <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} layout={settingsView} {...settingsProps} />
      )}

      <LoginDialog
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSubmit={handleSignIn}
        providers={providers}
        title="Sign in"
      />

      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} onImport={importFiles} />
    </div>
  );
}
