import type { EditorDocument, FileNode } from "../components";

/** A small project tree used by the docs examples. */
export const TREE: FileNode[] = [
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

/** A deeply nested tree, for the nested FileTree sample. */
export const DEEP_TREE: FileNode[] = [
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
                  { name: "avatar.png", path: "app/dashboard/settings/profile/avatar.png", type: "file" },
                  { name: "page.tsx", path: "app/dashboard/settings/profile/page.tsx" },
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

/** The open-able files that match TREE. */
export const INITIAL_DOCS: EditorDocument[] = [
  {
    id: "src/main.ts",
    title: "main.ts",
    content:
      "import { sum } from \"./utils\";\n\nexport function greet(name: string) {\n  return `Hello, ${name}`;\n}\n\nconsole.log(greet(\"world\"), sum(1, 2));\n",
  },
  {
    id: "src/utils.ts",
    title: "utils.ts",
    content: "export const sum = (a: number, b: number) => a + b;\n\nexport const greeting = \"hi\";\n",
  },
  {
    id: "README.md",
    title: "README.md",
    content: "# Demo\n\nSplit me!\n\n- Search with Ctrl+Shift+F\n- Open a file with Ctrl+P\n",
  },
];
