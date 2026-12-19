import { useId, useState, type ReactNode } from "react";
import { Modal, useDialog } from "../components/Overlay";
import { IconClose, IconGear, IconSparkle, IconUser } from "../components/Icons";
import { ThemePicker } from "../theme";
import { AI_MODELS, useSettings, type AiModelId } from "./SettingsProvider";

/**
 * How the settings are shown.
 * - "popup": a small centered dialog with every section stacked.
 * - "sidenav": a wide dialog with section links down the left side.
 * - "fullpage": covers the window, with the sidenav layout scaled to 75%.
 * The slide-in panel is SettingsDrawer.
 */
export type SettingsLayout = "popup" | "sidenav" | "fullpage";

export interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  layout?: SettingsLayout;
  /** Signed-in email, or null. Shown in the Account section. */
  account?: string | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

type SectionId = "appearance" | "editor" | "ai" | "account";

const SECTIONS: { id: SectionId; label: string; icon: ReactNode }[] = [
  { id: "appearance", label: "Appearance", icon: <IconGear size={16} /> },
  { id: "editor", label: "Editor", icon: <IconGear size={16} /> },
  { id: "ai", label: "AI assistant", icon: <IconSparkle size={16} /> },
  { id: "account", label: "Account", icon: <IconUser size={16} /> },
];

interface SectionProps {
  account?: string | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

function Appearance() {
  return (
    <div className="settings__group">
      <div className="settings__heading">Theme</div>
      <ThemePicker />
    </div>
  );
}

function Editor() {
  const { settings, update, reset } = useSettings();
  return (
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
        <input type="checkbox" checked={settings.lineNumbers} onChange={(e) => update({ lineNumbers: e.target.checked })} />
      </label>
      <label className="settings__row">
        <span>Highlight active line</span>
        <input type="checkbox" checked={settings.activeLine} onChange={(e) => update({ activeLine: e.target.checked })} />
      </label>
      <button type="button" className="settings__reset" onClick={reset}>
        Reset to defaults
      </button>
    </div>
  );
}

function AiAssistant() {
  const { settings, update } = useSettings();
  const { ai } = settings;
  const promptId = useId();
  const setAi = (patch: Partial<typeof ai>) => update({ ai: { ...ai, ...patch } });
  return (
    <div className="settings__group">
      <div className="settings__heading">AI assistant</div>
      <label className="settings__row">
        <span>Model</span>
        <select
          className="settings__select"
          value={ai.model}
          onChange={(e) => setAi({ model: e.target.value as AiModelId })}
        >
          {AI_MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </label>
      <label className="settings__row">
        <span>Creativity</span>
        <select
          className="settings__select"
          value={ai.temperature}
          onChange={(e) => setAi({ temperature: Number(e.target.value) as 0 | 0.5 | 1 })}
        >
          <option value={0}>Precise (0)</option>
          <option value={0.5}>Balanced (0.5)</option>
          <option value={1}>Varied (1)</option>
        </select>
      </label>
      <div className="settings__stack">
        <label htmlFor={promptId}>System prompt</label>
        <textarea
          id={promptId}
          className="settings__textarea"
          rows={4}
          maxLength={500}
          value={ai.systemPrompt}
          onChange={(e) => setAi({ systemPrompt: e.target.value })}
        />
        <span className="settings__hint">{ai.systemPrompt.length}/500</span>
      </div>
      <p className="settings__hint">
        Requests are sent only when your IDE connects a model. No API key is stored here.
      </p>
    </div>
  );
}

function Account({ account, onSignIn, onSignOut }: SectionProps) {
  return (
    <div className="settings__group">
      <div className="settings__heading">Account</div>
      {account ? (
        <>
          <p className="settings__hint">Signed in as {account}</p>
          {onSignOut && (
            <button type="button" className="settings__reset" onClick={onSignOut}>
              Sign out
            </button>
          )}
        </>
      ) : (
        <>
          <p className="settings__hint">You are not signed in.</p>
          {onSignIn && (
            <button type="button" className="settings__reset" onClick={onSignIn}>
              Sign in
            </button>
          )}
        </>
      )}
    </div>
  );
}

function renderSection(id: SectionId, props: SectionProps) {
  switch (id) {
    case "appearance":
      return <Appearance />;
    case "editor":
      return <Editor />;
    case "ai":
      return <AiAssistant />;
    case "account":
      return <Account {...props} />;
  }
}

/** Section links on the left, the chosen section on the right. */
function SideNavLayout(props: SectionProps) {
  const [current, setCurrent] = useState<SectionId>("appearance");
  return (
    <div className="settings-nav">
      <nav className="settings-nav__links" aria-label="Settings sections">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="settings-nav__link"
            aria-current={s.id === current ? "true" : undefined}
            onClick={() => setCurrent(s.id)}
          >
            {s.icon}
            <span>{s.label}</span>
          </button>
        ))}
      </nav>
      <div className="settings-nav__pane">{renderSection(current, props)}</div>
    </div>
  );
}

/** Every section stacked in one column. */
function StackedLayout(props: SectionProps) {
  return (
    <div className="settings">
      {SECTIONS.map((s) => (
        <div key={s.id}>{renderSection(s.id, props)}</div>
      ))}
    </div>
  );
}

function FullPage({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useDialog(open, onClose);
  const titleId = useId();
  if (!open) return null;
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} className="fullpage" tabIndex={-1}>
      <header className="fullpage__header">
        <h2 id={titleId} className="fullpage__title">
          {title}
        </h2>
        <button type="button" className="overlay__close" aria-label="Close" onClick={onClose}>
          <IconClose size={16} />
        </button>
      </header>
      {/* zoom scales the whole page to 75%; the content still fills the window width. */}
      <div className="fullpage__scale">{children}</div>
    </div>
  );
}

/** Settings as a popup, a sidenav dialog, or a full-page view. The drawer is SettingsDrawer. */
export function SettingsDialog({ open, onClose, layout = "sidenav", ...rest }: SettingsDialogProps) {
  if (layout === "fullpage") {
    return (
      <FullPage open={open} onClose={onClose} title="Settings">
        <SideNavLayout {...rest} />
      </FullPage>
    );
  }
  if (layout === "popup") {
    return (
      <Modal open={open} onClose={onClose} title="Settings" width={420}>
        <StackedLayout {...rest} />
      </Modal>
    );
  }
  return (
    <Modal open={open} onClose={onClose} title="Settings" width={760}>
      <SideNavLayout {...rest} />
    </Modal>
  );
}
