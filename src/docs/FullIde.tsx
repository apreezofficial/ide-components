import { useState, type KeyboardEvent } from "react";
import {
  CommandPalette,
  FileTree,
  LoginDialog,
  SearchPanel,
  SplitPane,
  StatusBar,
  TabGroups,
  Terminal,
  type EditorDocument,
  type LoginValues,
  type OpenRequest,
  type PaletteItem,
  type TerminalLine,
} from "../components";
import { SettingsDrawer, useSettings } from "../settings";
import { INITIAL_DOCS, TREE } from "./fixtures";

type View = "explorer" | "search" | null;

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

/** Gear icon for the settings button. */
const ICON_GEAR = (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path
      d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const ICON_EXPLORER = (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
    <path d="M4 5h6l2 2h8v12H4z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

const ICON_SEARCH = (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
    <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M20 20l-4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const ICON_TERMINAL = (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
    <rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7 9l3 3-3 3M12 15h5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ICON_ACCOUNT = (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
    <circle cx="12" cy="9" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M5 20c1.2-3.2 3.8-5 7-5s5.8 1.8 7 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/**
 * A complete editor built from the library: activity bar, explorer or search
 * sidebar, split editor groups, a terminal panel, a command palette (Ctrl+Shift+P),
 * quick open (Ctrl+P), find in files (Ctrl+Shift+F), settings (Ctrl+,) and a
 * sign-in dialog. The sign-in here is a local demo: nothing is sent anywhere.
 */
export function FullIdeExample() {
  const { settings } = useSettings();
  const [docs, setDocs] = useState<EditorDocument[]>(INITIAL_DOCS);
  const [view, setView] = useState<View>("explorer");
  const [panelOpen, setPanelOpen] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMode, setPaletteMode] = useState<"commands" | "files">("commands");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const [activeDoc, setActiveDoc] = useState<string | null>("src/main.ts");
  const [cursor, setCursor] = useState({ line: 1, column: 1, selected: 0 });
  const [termLines, setTermLines] = useState<TerminalLine[]>([
    outputLine("Type help for commands."),
  ]);

  const openDoc = (docId: string, options: { preview?: boolean; line?: number } = {}) => {
    setRequest({ docId, preview: options.preview ?? false, line: options.line, nonce: Math.random() });
  };

  const showSearch = () => setView("search");

  const commands: PaletteItem[] = [
    {
      id: "explorer",
      label: "Show explorer",
      hint: "Ctrl+Shift+E",
      run: () => setView("explorer"),
    },
    { id: "search", label: "Find in files", hint: "Ctrl+Shift+F", run: showSearch },
    { id: "terminal", label: "Toggle terminal", hint: "Ctrl+`", run: () => setPanelOpen((o) => !o) },
    { id: "clear", label: "Clear terminal", run: () => setTermLines([]) },
    { id: "settings", label: "Open settings", hint: "Ctrl+,", run: () => setSettingsOpen(true) },
    account
      ? { id: "signout", label: "Sign out", run: () => setAccount(null) }
      : { id: "signin", label: "Sign in", run: () => setLoginOpen(true) },
  ];

  const files: PaletteItem[] = docs.map((d) => ({
    id: d.id,
    label: d.id,
    hint: languageName(d.id),
    run: () => openDoc(d.id),
  }));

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
      setSettingsOpen(true);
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

  const handleSignIn = async (values: LoginValues) => {
    // Demo only: there is no server. The password is not stored or sent.
    await new Promise((resolve) => setTimeout(resolve, 500));
    setAccount(values.email);
    setLoginOpen(false);
  };

  const editors = (
    <TabGroups
      documents={docs}
      initialOpenIds={["src/main.ts"]}
      open={request}
      onActiveChange={setActiveDoc}
      onCursorChange={(_, pos) => setCursor(pos)}
      onChange={(id, content) =>
        setDocs((ds) => ds.map((d) => (d.id === id ? { ...d, content } : d)))
      }
      editor={{
        tabSize: settings.tabSize,
        fontSize: settings.fontSize,
        lineNumbers: settings.lineNumbers,
        activeLine: settings.activeLine,
      }}
    />
  );

  const main = (
    <div className="ide__main">
      {panelOpen ? (
        <SplitPane direction="vertical" initialSize={300} minSize={90}>
          <div className="ide__editors">{editors}</div>
          <Terminal lines={termLines} onCommand={runCommand} onClear={() => setTermLines([])} />
        </SplitPane>
      ) : (
        <div className="ide__editors">{editors}</div>
      )}
    </div>
  );

  const sidebar = (
    <aside className="ide__explorer" aria-label={view === "search" ? "Search" : "Explorer"}>
      <div className="ide__panel-title">{view === "search" ? "Search" : "Explorer"}</div>
      <div className="ide__sidebar-body">
        {view === "search" ? (
          <SearchPanel
            documents={docs}
            onOpenMatch={(docId, line) => openDoc(docId, { line })}
          />
        ) : (
          <FileTree
            nodes={TREE}
            selectedPath={activeDoc}
            onSelect={(node) => openDoc(node.path, { preview: true })}
          />
        )}
      </div>
    </aside>
  );

  return (
    <div className="ide" tabIndex={0} onKeyDown={hotkeys}>
      <div className="ide__body">
        <nav className="ide__activity" aria-label="Views">
          <button
            type="button"
            className="ide__activity-btn"
            aria-pressed={view === "explorer"}
            aria-label="Explorer"
            title="Explorer (Ctrl+Shift+E)"
            onClick={() => setView((v) => (v === "explorer" ? null : "explorer"))}
          >
            {ICON_EXPLORER}
          </button>
          <button
            type="button"
            className="ide__activity-btn"
            aria-pressed={view === "search"}
            aria-label="Search"
            title="Search (Ctrl+Shift+F)"
            onClick={() => setView((v) => (v === "search" ? null : "search"))}
          >
            {ICON_SEARCH}
          </button>
          <button
            type="button"
            className="ide__activity-btn"
            aria-pressed={panelOpen}
            aria-label="Terminal"
            title="Terminal (Ctrl+`)"
            onClick={() => setPanelOpen((o) => !o)}
          >
            {ICON_TERMINAL}
          </button>

          <div className="ide__activity-spacer" />

          <button
            type="button"
            className="ide__activity-btn"
            aria-label={account ? `Signed in as ${account}. Sign out` : "Sign in"}
            title={account ? `Signed in as ${account}` : "Sign in"}
            onClick={() => (account ? setAccount(null) : setLoginOpen(true))}
          >
            {ICON_ACCOUNT}
          </button>
          <button
            type="button"
            className="ide__activity-btn"
            aria-label="Settings"
            title="Settings (Ctrl+,)"
            onClick={() => setSettingsOpen(true)}
          >
            {ICON_GEAR}
          </button>
        </nav>

        {view ? (
          <SplitPane initialSize={210} minSize={140}>
            {sidebar}
            {main}
          </SplitPane>
        ) : (
          main
        )}
      </div>

      <StatusBar
        items={[
          { id: "branch", label: "main" },
          { id: "file", label: activeDoc ?? "No file open" },
          {
            id: "pos",
            label: `Ln ${cursor.line}, Col ${cursor.column}${cursor.selected ? ` (${cursor.selected} selected)` : ""}`,
            align: "right",
          },
          { id: "spaces", label: `Spaces: ${settings.tabSize}`, align: "right" },
          { id: "lang", label: languageName(activeDoc), align: "right" },
          {
            id: "account",
            label: account ? `● ${account}` : "Signed out",
            align: "right",
          },
        ]}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={paletteMode === "commands" ? commands : files}
        title={paletteMode === "commands" ? "Command palette" : "Go to file"}
        placeholder={paletteMode === "commands" ? "Type a command…" : "Type a file name…"}
      />

      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <LoginDialog
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSubmit={handleSignIn}
      />
    </div>
  );
}
