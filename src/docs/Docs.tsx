import { useState, type ReactNode } from "react";
import {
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
import { SettingsDrawer } from "../settings";
import { THEMES, ThemePicker, useTheme, type ThemeId } from "../theme";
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
    <div className="theme-gallery">
      {Object.values(THEMES).map((t) => (
        <button
          key={t.id}
          type="button"
          className={`theme-card${t.id === themeId ? " theme-card--active" : ""}`}
          onClick={() => setThemeId(t.id as ThemeId)}
          aria-pressed={t.id === themeId}
        >
          <span className="theme-card__swatch" style={{ background: t.tokens.bg }}>
            <span style={{ background: t.tokens["bg-panel"] }} />
            <span style={{ background: t.tokens.accent }} />
            <span style={{ background: t.tokens["chip-folder"] }} />
            <span style={{ background: t.tokens["chip-link"] }} />
          </span>
          <span className="theme-card__name">{t.name}</span>
          <span className="theme-card__mode">{t.mode}</span>
        </button>
      ))}
    </div>
  );
}

// ---------- Examples ----------

function SplitPaneExample() {
  return (
    <div className="docs__box docs__box--short">
      <SplitPane initialSize={120} minSize={60}>
        <div className="docs__pad">Left pane</div>
        <div className="docs__pad">Right pane. Drag the divider, or focus it and use the arrow keys.</div>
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
    <div className="docs__box docs__box--short">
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
      <div className="docs__pad docs__muted">
        Drag tabs to reorder. Double-click the italic preview tab to keep it open.
      </div>
    </div>
  );
}

const TAB_DOCS: EditorDocument[] = INITIAL_DOCS;

function TabGroupsExample() {
  const [request, setRequest] = useState<OpenRequest | null>(null);
  return (
    <div className="docs__box docs__box--tall">
      <SplitPane initialSize={170} minSize={100}>
        <div className="docs__explorer">
          <FileTree
            nodes={TREE}
            selectedPath={request?.docId ?? null}
            onSelect={(node) =>
              setRequest({ docId: node.path, preview: true, nonce: Math.random() })
            }
          />
        </div>
        <TabGroups documents={TAB_DOCS} initialOpenIds={["src/main.ts"]} open={request} />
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
    <div className="docs__variants">
      {variants.map((v) => (
        <div key={v.id} className="docs__variant">
          <div className="docs__variant-label">variant="{v.label}"</div>
          <div className="docs__box">
            <div className="docs__explorer">
              <FileTree
                nodes={TREE}
                selectedPath={selected}
                onSelect={(n) => setSelected(n.path)}
                variant={v.id}
              />
            </div>
            <div className="docs__pad docs__muted">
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
    <div className="docs__variants">
      {(["default", "boxed"] as FileTreeVariant[]).map((v) => (
        <div key={v} className="docs__variant">
          <div className="docs__variant-label">variant="{v}" · defaultExpanded</div>
          <div className="docs__box">
            <div className="docs__explorer">
              <FileTree
                nodes={DEEP_TREE}
                selectedPath={selected}
                onSelect={(n) => setSelected(n.path)}
                variant={v}
                defaultExpanded
              />
            </div>
            <div className="docs__pad docs__muted">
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
    <div className="docs__box docs__box--short">
      <CodeEditor
        value={value}
        onChange={setValue}
        language="ts"
        onSave={() => setSaved(new Date().toLocaleTimeString())}
      />
      <div className="docs__pad docs__muted">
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
    <div className="docs__box docs__box--short">
      <Terminal lines={lines} onCommand={run} onClear={() => setLines([])} />
    </div>
  );
}

function StatusBarExample() {
  return (
    <div className="docs__box">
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
    <div className="docs__pad">
      <div className="docs__buttons">
        <button type="button" className="docs__button" onClick={() => setModalOpen(true)}>
          Open modal
        </button>
        <button type="button" className="docs__button" onClick={() => setDrawerOpen(true)}>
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
    <div className="docs__pad">
      <button type="button" className="docs__button" onClick={() => setOpen(true)}>
        Open command palette
      </button>
      <span className="docs__muted-inline">{lastRun ? ` Last command: ${lastRun}` : " Type to filter, arrows to move, Enter to run."}</span>
      <CommandPalette open={open} onClose={() => setOpen(false)} items={items} />
    </div>
  );
}

function SearchPanelExample() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="docs__box">
      <div className="docs__pad">
        <SearchPanel
          documents={TAB_DOCS}
          onOpenMatch={(docId, lineNo) => setOpened(`${docId}:${lineNo}`)}
        />
      </div>
      <div className="docs__pad docs__muted">
        {opened ? `Clicked ${opened}` : "Try “greet”. Match case and regex toggles are on the right."}
      </div>
    </div>
  );
}

function SettingsExample() {
  const [open, setOpen] = useState(false);
  return (
    <div className="docs__pad">
      <button type="button" className="docs__button" onClick={() => setOpen(true)}>
        Open settings
      </button>
      <span className="docs__muted-inline"> Changes are saved in this browser.</span>
      <SettingsDrawer open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function LoginExample() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const handleSubmit = async (values: LoginValues) => {
    // Demo only: nothing is sent. Throw to show an error instead.
    await new Promise((r) => setTimeout(r, 400));
    setSignedIn(values.email);
    setOpen(false);
  };
  return (
    <div className="docs__pad">
      <button type="button" className="docs__button" onClick={() => setOpen(true)}>
        Open sign-in
      </button>
      <span className="docs__muted-inline">
        {signedIn ? ` Signed in as ${signedIn} (demo, nothing was sent).` : " Demo only: no data leaves the page."}
      </span>
      <LoginDialog open={open} onClose={() => setOpen(false)} onSubmit={handleSubmit} />
    </div>
  );
}

// ---------- Sections ----------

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
      { name: "editor", type: "EditorOptions", description: "tabSize, fontSize, lineNumbers, activeLine for every group." },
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
      "Editor settings in a side drawer: font size, tab size, line numbers, active-line highlight, the theme, and a reset button. SettingsProvider keeps them in local storage.",
    props: [
      { name: "SettingsProvider", type: "component", description: "Wrap the app once. Saves changes to local storage." },
      { name: "useSettings()", type: "hook", description: "Returns { settings, update(patch), reset() }." },
      { name: "SettingsDrawer", type: "component", description: "The settings panel. Takes open and onClose." },
    ],
    example: <SettingsExample />,
  },
  {
    id: "login",
    title: "LoginDialog",
    summary:
      "A sign-in form in a dialog. It validates the email and password length, shows errors from onSubmit, and disables the form while submitting. It sends nothing itself: your onSubmit decides what sign-in does.",
    props: [
      { name: "open", type: "boolean", description: "Whether the dialog is showing." },
      { name: "onClose", type: "() => void", description: "Called on Escape or the close button." },
      { name: "onSubmit", type: "(values) => Promise<void> | void", description: "Receives { email, password }. Throw an Error to show its message." },
      { name: "minPasswordLength", type: "number", description: "Checked before onSubmit. Default 8." },
    ],
    example: <LoginExample />,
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
];

export function Docs() {
  return (
    <div className="docs">
      <nav className="docs__nav" aria-label="Components">
        <div className="docs__brand">ide-components</div>
        <ThemePicker />
        <a href="#intro">Introduction</a>
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`}>
            {s.title}
          </a>
        ))}
      </nav>

      <main className="docs__main">
        <section id="intro">
          <h1>ide-components</h1>
          <p>
            All the components you need to build your own IDE, in one place.
            Each section below shows a component, its props, and a live example.
          </p>
          <h3>Themes</h3>
          <p>
            Every component reads its colors from theme variables. Pick a theme
            here or in the sidebar, and your choice is remembered.
          </p>
          <ThemeGallery />
          <h3>Install and run</h3>
          <pre className="docs__code">{`npm install
npm run dev     # docs at http://localhost:5173
npm run build   # typecheck and production build`}</pre>
        </section>

        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className="docs__section">
            <h2>{s.title}</h2>
            <p>{s.summary}</p>
            <h3>Props</h3>
            <table className="docs__table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {s.props.map((p) => (
                  <tr key={p.name}>
                    <td><code>{p.name}</code></td>
                    <td><code>{p.type}</code></td>
                    <td>{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3>Example</h3>
            {s.example}
          </section>
        ))}
      </main>
    </div>
  );
}
