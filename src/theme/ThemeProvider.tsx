import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_THEME_ID, THEMES, type ThemeId } from "./themes";

const STORAGE_KEY = "ide-components:theme";

/** shadcn/ui variable -> theme token. Components use bg-background, text-muted-foreground, and so on. */
const SHADCN_MAP = {
  background: "bg",
  foreground: "fg",
  card: "bg-panel",
  "card-foreground": "fg",
  popover: "bg-panel",
  "popover-foreground": "fg",
  primary: "accent",
  "primary-foreground": "accent-fg",
  secondary: "bg-tab",
  "secondary-foreground": "fg",
  muted: "bg-hover",
  "muted-foreground": "fg-muted",
  accent: "bg-hover",
  "accent-foreground": "fg",
  destructive: "error",
  border: "border",
  input: "border",
  ring: "accent",
} as const;

interface ThemeContextValue {
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isThemeId(value: string | null): value is ThemeId {
  return value !== null && Object.prototype.hasOwnProperty.call(THEMES, value);
}

function readStoredTheme(): ThemeId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isThemeId(stored)) return stored;
  } catch {
    // Storage can be blocked (private mode, disabled site data). Use the default.
  }
  return DEFAULT_THEME_ID;
}

export interface ThemeProviderProps {
  children: ReactNode;
  /** Theme to start with. Defaults to the last one chosen, else "midnight". */
  initialTheme?: ThemeId;
}

/**
 * Applies a theme by writing its colors to CSS variables on <html>.
 * Any component inside can read or change the theme with useTheme().
 */
export function ThemeProvider({ children, initialTheme }: ThemeProviderProps) {
  const [themeId, setThemeId] = useState<ThemeId>(
    () => initialTheme ?? readStoredTheme(),
  );

  // Layout effect, so the first paint already uses the chosen colors.
  useLayoutEffect(() => {
    const theme = THEMES[themeId];
    const root = document.documentElement;
    root.dataset.theme = theme.id;
    root.style.colorScheme = theme.mode;
    // Every token is also available as --<name> (for syntax and chip colors).
    for (const [name, value] of Object.entries(theme.tokens)) {
      root.style.setProperty(`--${name}`, value);
    }
    // shadcn/ui reads its own variable names; map our tokens onto them.
    for (const [shadcn, token] of Object.entries(SHADCN_MAP)) {
      root.style.setProperty(`--${shadcn}`, theme.tokens[token]);
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme.id);
    } catch {
      // Not saved; the theme still applies for this visit.
    }
  }, [themeId]);

  const value = useMemo(() => ({ themeId, setThemeId }), [themeId]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

/** A dropdown that switches between the available themes. */
export function ThemePicker() {
  const { themeId, setThemeId } = useTheme();
  return (
    <label className="mx-1 mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
      <span className="whitespace-nowrap">Theme</span>
      <select
        className="max-w-[140px] flex-1 cursor-pointer rounded-md border bg-background px-2 py-1 text-foreground"
        value={themeId}
        onChange={(e) => {
          if (isThemeId(e.target.value)) setThemeId(e.target.value);
        }}
      >
        {Object.values(THEMES).map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </label>
  );
}
