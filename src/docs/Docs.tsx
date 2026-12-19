import { useState, type ReactNode } from "react";
import {
  CodeEditor,
  FileTree,
  SplitPane,
  StatusBar,
  TabBar,
  Terminal,
  TabGroups,
  resolveType,
  type EditorDocument,
  type OpenRequest,
  type FileNode,
  type FileTreeVariant,
  type TerminalLine,
} from "../components";
import { THEMES, ThemePicker, useTheme, type ThemeId } from "../theme";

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

const TREE: FileNode[] = [
  {
    name: "src",
    path: "src",
    children: [
      { name: "main.ts", path: "src/main.ts" },
      { name: "utils.ts", path: "src/utils.ts" },
    ],
  },
  { name: "README.md", path: "README.md" },
  { name: "docs", path: "docs", type: "folder", children: [] },
  { name: "current.ts", path: "current.ts", type: "symlink" },
];

function SplitPaneExample() {
  return (
    <div className="docs__box docs__box--short">
      <SplitPane initialSize={120} minSize={60}>
        <div className="docs__pad">Left pane</div>
        <div className="docs__pad">Right pane. Drag the divider.</div>
      </SplitPane>
    </div>
  );
}

function TabBarExample() {
  const [tabs, setTabs] = useState([
    { id: "a", title: "main.ts" },
    { id: "b", title: "utils.ts", dirty: true },
    { id: "c", title: "README.md" },
  ]);
  const [active, setActive] = useState<string | null>("a");
  return (
    <div className="docs__box docs__box--short">
      <TabBar
        tabs={tabs}
        activeId={active}
        onSelect={setActive}
        onClose={(id) => {
          setTabs((t) => t.filter((x) => x.id !== id));
          setActive((cur) => (cur === id ? null : cur));
        }}
      />
      <div className="docs__pad">Active: {active ?? "none"}</div>
    </div>
  );
}

const TAB_DOCS: EditorDocument[] = [
  {
    id: "src/main.ts",
    title: "main.ts",
    content: "export function greet(name: string) {\n  return `Hello, ${name}`;\n}\n",
  },
  {
    id: "src/utils.ts",
    title: "utils.ts",
    content: "export const sum = (a: number, b: number) => a + b;\n",
  },
  { id: "README.md", title: "README.md", content: "# Demo\n\nSplit me!\n" },
];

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

const LANGUAGE_BY_EXT: Record<string, string> = {
  ts: "TypeScript",
  md: "Markdown",
};

function languageOf(id: string | null): string {
  if (!id) return "Plain Text";
  const ext = id.split(".").pop() ?? "";
  return LANGUAGE_BY_EXT[ext] ?? "Plain Text";
}

const ICON_EXPLORER = (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
    <path d="M4 5h6l2 2h8v12H4z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

const ICON_TERMINAL = (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
    <rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7 9l3 3-3 3M12 15h5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function IdeExample() {
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const [activeDoc, setActiveDoc] = useState<string | null>("src/main.ts");
  const [cursor, setCursor] = useState({ line: 1, column: 1, selected: 0 });
  const [termLines, setTermLines] = useState<TerminalLine[]>([
    line("Type help for commands."),
  ]);

  const runCommand = (command: string) => {
    const [cmd, ...args] = command.split(" ");
    const out = [line(`$ ${command}`, "input")];
    if (cmd === "help") out.push(line("Commands: help, ls, echo <text>, clear"));
    else if (cmd === "ls") out.push(line(TAB_DOCS.map((d) => d.id).join("  ")));
    else if (cmd === "echo") out.push(line(args.join(" ")));
    else out.push(line(`command not found: ${cmd}`, "error"));
    setTermLines((prev) => [...prev, ...out]);
  };

  const explorer = (
    <aside className="ide__explorer" aria-label="Explorer">
      <div className="ide__panel-title">Explorer</div>
      <FileTree
        nodes={TREE}
        selectedPath={activeDoc}
        onSelect={(node) => setRequest({ docId: node.path, preview: true, nonce: Math.random() })}
      />
    </aside>
  );

  const editors = (
    <TabGroups
      documents={TAB_DOCS}
      initialOpenIds={["src/main.ts"]}
      open={request}
      onActiveChange={setActiveDoc}
      onCursorChange={(_, pos) => setCursor(pos)}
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

  return (
    <div className="ide">
      <div className="ide__body">
        <nav className="ide__activity" aria-label="Views">
          <button
            type="button"
            className="ide__activity-btn"
            aria-pressed={explorerOpen}
            aria-label="Toggle explorer"
            title="Explorer"
            onClick={() => setExplorerOpen((o) => !o)}
          >
            {ICON_EXPLORER}
          </button>
          <button
            type="button"
            className="ide__activity-btn"
            aria-pressed={panelOpen}
            aria-label="Toggle terminal"
            title="Terminal"
            onClick={() => setPanelOpen((o) => !o)}
          >
            {ICON_TERMINAL}
          </button>
        </nav>

        {explorerOpen ? (
          <SplitPane initialSize={200} minSize={120}>
            {explorer}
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
          { id: "pos", label: `Ln ${cursor.line}, Col ${cursor.column}${cursor.selected ? ` (${cursor.selected} selected)` : ""}`, align: "right" },
          { id: "spaces", label: "Spaces: 2", align: "right" },
          { id: "lang", label: languageOf(activeDoc), align: "right" },
        ]}
      />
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
                : "Click a folder to expand it, or a file to select it."}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const DEEP_TREE: FileNode[] = [
  {
    name: "app",
    path: "app",
    children: [
      {
        name: "(auth)",
        path: "app/(auth)",
        children: [
          {
            name: "login",
            path: "app/(auth)/login",
            children: [
              { name: "page.tsx", path: "app/(auth)/login/page.tsx" },
              { name: "actions.ts", path: "app/(auth)/login/actions.ts" },
            ],
          },
        ],
      },
      {
        name: "dashboard",
        path: "app/dashboard",
        children: [
          {
            name: "settings",
            path: "app/dashboard/settings",
            children: [
              {
                name: "profile",
                path: "app/dashboard/settings/profile",
                children: [
                  {
                    name: "avatar.png",
                    path: "app/dashboard/settings/profile/avatar.png",
                    type: "file",
                  },
                  {
                    name: "page.tsx",
                    path: "app/dashboard/settings/profile/page.tsx",
                  },
                ],
              },
            ],
          },
        ],
      },
      { name: "layout.tsx", path: "app/layout.tsx" },
    ],
  },
  {
    name: "components",
    path: "components",
    children: [
      {
        name: "ui",
        path: "components/ui",
        children: [
          {
            name: "button",
            path: "components/ui/button",
            children: [
              { name: "index.tsx", path: "components/ui/button/index.tsx" },
              { name: "button.css", path: "components/ui/button/button.css" },
            ],
          },
        ],
      },
    ],
  },
  { name: "package.json", path: "package.json" },
];

function NestedTreeExample() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="docs__variants">
      {(["default", "boxed"] as FileTreeVariant[]).map((v) => (
        <div key={v} className="docs__variant">
          <div className="docs__variant-label">
            variant="{v}" · defaultExpanded
          </div>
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
  return (
    <div className="docs__box docs__box--short">
      <CodeEditor value={value} onChange={setValue} language="ts" />
    </div>
  );
}

let lineId = 0;
const line = (text: string, kind: TerminalLine["kind"] = "output"): TerminalLine => ({
  id: lineId++,
  text,
  kind,
});

function TerminalExample() {
  const [lines, setLines] = useState<TerminalLine[]>([
    line("Try: help, echo hi, clear"),
  ]);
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
      <Terminal lines={lines} onCommand={run} />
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

const SECTIONS: SectionDoc[] = [
  {
    id: "split-pane",
    title: "SplitPane",
    summary:
      "Two panes separated by a draggable handle. Stack them with direction=\"vertical\". The parent must give it a height or width.",
    props: [
      { name: "direction", type: "\"horizontal\" | \"vertical\"", description: "Side by side (default) or stacked." },
      { name: "initialSize", type: "number", description: "Starting size in px of the first pane. Default 240." },
      { name: "minSize", type: "number", description: "Smallest size in px for either pane. Default 80." },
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
      { name: "tabs", type: "EditorTab[]", description: "{ id, title, dirty? } for each open tab." },
      { name: "activeId", type: "string | null", description: "The selected tab's id." },
      { name: "onSelect", type: "(id) => void", description: "Called when a tab is clicked." },
      { name: "onClose", type: "(id) => void", description: "Optional. Shows the close button." },
      { name: "onPin", type: "(id) => void", description: "Optional. Double-click keeps a preview tab open." },
      { name: "onMoveTab", type: "(payload, toIndex) => void", description: "Optional. Enables drag-to-reorder and drops from other groups." },
      { name: "tab.preview", type: "boolean", description: "Shows the tab in italics as a preview." },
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
      { name: "open", type: "OpenRequest | null", description: "{ docId, preview?, nonce }. Change nonce to open a file from outside." },
      { name: "onChange", type: "(docId, content) => void", description: "Called on every edit." },
    ],
    example: <TabGroupsExample />,
  },
  {
    id: "ide",
    title: "Full IDE",
    summary:
      "All the pieces together, the way a real editor lays them out: an activity bar, a resizable explorer, split editor groups, a terminal panel and a status bar that follows the caret.",
    props: [
      { name: "Composes", type: "SplitPane, FileTree, TabGroups, Terminal, StatusBar", description: "Wired so the explorer opens files, the status bar follows the caret, and the terminal runs demo commands." },
    ],
    example: <IdeExample />,
  },
  {
    id: "file-tree",
    title: "FileTree",
    summary:
      "A nested explorer with three node types: folder (expands on click), file, and symlink. Omit type to infer folder or file from children.",
    props: [
      { name: "nodes", type: "FileNode[]", description: "The top-level entries." },
      { name: "selectedPath", type: "string | null", description: "Path of the highlighted entry." },
      { name: "onSelect", type: "(node) => void", description: "Called for files and symlinks." },
      { name: "FileNode.type", type: "\"folder\" | \"file\" | \"symlink\"", description: "Optional. Defaults from children." },
      { name: "variant", type: "\"default\" | \"compact\" | \"boxed\"", description: "Visual style. Default \"default\"." },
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
      "A plain-text editor with a line-number gutter. The Tab key inserts spaces instead of moving focus.",
    props: [
      { name: "value", type: "string", description: "The text in the editor." },
      { name: "onChange", type: "(value) => void", description: "Called on every edit." },
      { name: "readOnly", type: "boolean", description: "Disables editing. Default false." },
      { name: "tabSize", type: "number", description: "Spaces inserted by Tab. Default 2." },
      { name: "placeholder", type: "string", description: "Shown when the editor is empty." },
    ],
    example: <CodeEditorExample />,
  },
  {
    id: "terminal",
    title: "Terminal",
    summary:
      "An output log with a command input at the bottom. You run the commands yourself in onCommand; it does not execute anything.",
    props: [
      { name: "lines", type: "TerminalLine[]", description: "The output so far. Kind is input, output or error." },
      { name: "onCommand", type: "(command) => void", description: "Called with the text on Enter." },
      { name: "prompt", type: "string", description: "Prompt symbol. Default \"$\"." },
    ],
    example: <TerminalExample />,
  },
  {
    id: "status-bar",
    title: "StatusBar",
    summary:
      "A thin footer for status text. Items align left by default; set align=\"right\" to move one to the right.",
    props: [
      { name: "items", type: "StatusItem[]", description: "{ id, label, align? } for each item." },
    ],
    example: <StatusBarExample />,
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
