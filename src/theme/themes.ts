/**
 * Every color the components use. Each theme sets all of them.
 * They become CSS variables: --bg, --bg-panel, --accent, and so on.
 */
export interface ThemeTokens {
  /** Main background: editor and terminal. */
  bg: string;
  /** Side panels: explorer and docs navigation. */
  "bg-panel": string;
  /** Inactive tabs and the tab strip. */
  "bg-tab": string;
  /** The selected tab. */
  "bg-tab-active": string;
  /** Hover and selected-row background. */
  "bg-hover": string;
  border: string;
  fg: string;
  "fg-muted": string;
  accent: string;
  /** Second brand color, the other end of gradients. */
  "accent-2": string;
  "accent-fg": string;
  error: string;
  /** Command input and links. */
  info: string;
  "chip-folder": string;
  "chip-file": string;
  "chip-link": string;
  "syntax-comment": string;
  "syntax-string": string;
  "syntax-number": string;
  "syntax-keyword": string;
  "syntax-type": string;
  "syntax-fn": string;
}

export type ThemeMode = "dark" | "light";

export interface Theme {
  id: string;
  name: string;
  mode: ThemeMode;
  tokens: ThemeTokens;
}

export const THEMES = {
  midnight: {
    id: "midnight",
    name: "Midnight",
    mode: "dark",
    tokens: {
      bg: "#0a0c12",
      "bg-panel": "#0f121a",
      "bg-tab": "#0c0f16",
      "bg-tab-active": "#0a0c12",
      "bg-hover": "#191e2c",
      border: "#1f2535",
      fg: "#e9ecf5",
      "fg-muted": "#8890a8",
      accent: "#7c8cff",
      "accent-2": "#c084fc",
      "accent-fg": "#0a0c12",
      error: "#ff6b81",
      info: "#7cc4ff",
      "chip-folder": "#f5c26b",
      "chip-file": "#8fb8ff",
      "chip-link": "#c39bff",
      "syntax-comment": "#6b7390",
      "syntax-string": "#a6e3a1",
      "syntax-number": "#fab387",
      "syntax-keyword": "#c792ea",
      "syntax-type": "#f5c26b",
      "syntax-fn": "#82aaff",
    },
  },
  daylight: {
    id: "daylight",
    name: "Daylight",
    mode: "light",
    tokens: {
      bg: "#ffffff",
      "bg-panel": "#f8f9fc",
      "bg-tab": "#f2f4f9",
      "bg-tab-active": "#ffffff",
      "bg-hover": "#eceff7",
      border: "#e2e6ef",
      fg: "#141927",
      "fg-muted": "#636d86",
      accent: "#5456f0",
      "accent-2": "#a855f7",
      "accent-fg": "#ffffff",
      error: "#d6336c",
      info: "#1c5fd6",
      "chip-folder": "#d9a13b",
      "chip-file": "#3b6cf6",
      "chip-link": "#9b59d0",
      "syntax-comment": "#8a92a3",
      "syntax-string": "#1a7f37",
      "syntax-number": "#b35900",
      "syntax-keyword": "#8250df",
      "syntax-type": "#9a6700",
      "syntax-fn": "#0550ae",
    },
  },
  dracula: {
    id: "dracula",
    name: "Dracula",
    mode: "dark",
    tokens: {
      bg: "#282a36",
      "bg-panel": "#21222c",
      "bg-tab": "#21222c",
      "bg-tab-active": "#282a36",
      "bg-hover": "#44475a",
      border: "#3a3d4d",
      fg: "#f8f8f2",
      "fg-muted": "#9aa0b4",
      accent: "#bd93f9",
      "accent-2": "#ff79c6",
      "accent-fg": "#282a36",
      error: "#ff5555",
      info: "#8be9fd",
      "chip-folder": "#f1fa8c",
      "chip-file": "#8be9fd",
      "chip-link": "#ff79c6",
      "syntax-comment": "#6272a4",
      "syntax-string": "#f1fa8c",
      "syntax-number": "#bd93f9",
      "syntax-keyword": "#ff79c6",
      "syntax-type": "#8be9fd",
      "syntax-fn": "#50fa7b",
    },
  },
  nord: {
    id: "nord",
    name: "Nord",
    mode: "dark",
    tokens: {
      bg: "#2e3440",
      "bg-panel": "#272c36",
      "bg-tab": "#272c36",
      "bg-tab-active": "#2e3440",
      "bg-hover": "#3b4252",
      border: "#434c5e",
      fg: "#eceff4",
      "fg-muted": "#9099a8",
      accent: "#88c0d0",
      "accent-2": "#b48ead",
      "accent-fg": "#2e3440",
      error: "#bf616a",
      info: "#81a1c1",
      "chip-folder": "#ebcb8b",
      "chip-file": "#81a1c1",
      "chip-link": "#b48ead",
      "syntax-comment": "#616e88",
      "syntax-string": "#a3be8c",
      "syntax-number": "#b48ead",
      "syntax-keyword": "#81a1c1",
      "syntax-type": "#ebcb8b",
      "syntax-fn": "#88c0d0",
    },
  },
} as const satisfies Record<string, Theme>;

export type ThemeId = keyof typeof THEMES;

export const DEFAULT_THEME_ID: ThemeId = "midnight";
