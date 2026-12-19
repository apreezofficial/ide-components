import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Drawer } from "../components/Overlay";
import { ThemePicker } from "../theme";

export const AI_MODELS = [
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5" },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
  { id: "claude-opus-5-5", label: "Claude Opus 5.5" },
] as const;

export type AiModelId = (typeof AI_MODELS)[number]["id"];

export interface AiSettings {
  model: AiModelId;
  /** 0 is most predictable, 1 is most varied. */
  temperature: 0 | 0.5 | 1;
  /** Instructions sent before every request. Capped at 500 characters. */
  systemPrompt: string;
}

export interface EditorSettings {
  fontSize: 12 | 13 | 14;
  tabSize: 2 | 4;
  lineNumbers: boolean;
  activeLine: boolean;
  ai: AiSettings;
}

export const DEFAULT_AI: AiSettings = {
  model: "claude-haiku-5-5",
  temperature: 0,
  systemPrompt: "You are a helpful coding assistant inside an IDE.",
};

export const DEFAULT_SETTINGS: EditorSettings = {
  fontSize: 13,
  tabSize: 2,
  lineNumbers: true,
  activeLine: true,
  ai: DEFAULT_AI,
};

const STORAGE_KEY = "ide-components:settings";

function sanitizeAi(raw: unknown): AiSettings {
  const input = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const model = AI_MODELS.find((m) => m.id === input.model)?.id ?? DEFAULT_AI.model;
  const temperature = ([0, 0.5, 1] as const).includes(input.temperature as 0) ? (input.temperature as 0) : DEFAULT_AI.temperature;
  const systemPrompt =
    typeof input.systemPrompt === "string" ? input.systemPrompt.slice(0, 500) : DEFAULT_AI.systemPrompt;
  return { model, temperature, systemPrompt };
}

/** Keeps only known keys with valid values. Anything else falls back to the default. */
export function sanitizeSettings(raw: unknown): EditorSettings {
  const input = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  return {
    fontSize: ([12, 13, 14] as const).includes(input.fontSize as 12) ? (input.fontSize as 12) : DEFAULT_SETTINGS.fontSize,
    tabSize: ([2, 4] as const).includes(input.tabSize as 2) ? (input.tabSize as 2) : DEFAULT_SETTINGS.tabSize,
    lineNumbers: typeof input.lineNumbers === "boolean" ? input.lineNumbers : DEFAULT_SETTINGS.lineNumbers,
    activeLine: typeof input.activeLine === "boolean" ? input.activeLine : DEFAULT_SETTINGS.activeLine,
    ai: sanitizeAi(input.ai),
  };
}

function readStored(): EditorSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return sanitizeSettings(raw ? JSON.parse(raw) : {});
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface SettingsContextValue {
  settings: EditorSettings;
  update: (patch: Partial<EditorSettings>) => void;
  reset: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

/** Holds editor settings and saves them in the browser. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<EditorSettings>(readStored);

  const value = useMemo<SettingsContextValue>(() => {
    const save = (next: EditorSettings) => {
      setSettings(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Not saved; the change still applies for this visit.
      }
    };
    return {
      settings,
      update: (patch) => save({ ...settings, ...patch }),
      reset: () => save(DEFAULT_SETTINGS),
    };
    // `save` only uses setSettings and localStorage, so depending on settings is enough.
  }, [settings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}

/** A side drawer with editor settings and the theme picker. */
export function SettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, update, reset } = useSettings();
  return (
    <Drawer open={open} onClose={onClose} title="Settings" side="right" width={300}>
      <div className="settings">
        <div className="settings__group">
          <div className="settings__heading">Appearance</div>
          <ThemePicker />
        </div>

        <div className="settings__group">
          <div className="settings__heading">Editor</div>

          <label className="settings__row">
            <span>Font size</span>
            <select
              className="settings__select"
              value={settings.fontSize}
              onChange={(e) => update({ fontSize: Number(e.target.value) as 12 | 13 | 14 })}
            >
              <option value={12}>12 px</option>
              <option value={13}>13 px</option>
              <option value={14}>14 px</option>
            </select>
          </label>

          <label className="settings__row">
            <span>Tab size</span>
            <select
              className="settings__select"
              value={settings.tabSize}
              onChange={(e) => update({ tabSize: Number(e.target.value) as 2 | 4 })}
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </label>

          <label className="settings__row">
            <span>Line numbers</span>
            <input
              type="checkbox"
              checked={settings.lineNumbers}
              onChange={(e) => update({ lineNumbers: e.target.checked })}
            />
          </label>

          <label className="settings__row">
            <span>Highlight active line</span>
            <input
              type="checkbox"
              checked={settings.activeLine}
              onChange={(e) => update({ activeLine: e.target.checked })}
            />
          </label>
        </div>

        <button type="button" className="settings__reset" onClick={reset}>
          Reset to defaults
        </button>
      </div>
    </Drawer>
  );
}
