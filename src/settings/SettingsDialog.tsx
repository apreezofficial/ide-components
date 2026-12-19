import { useId, useState, type ReactNode } from "react";
import { Cog, Sparkles, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Modal } from "../components/Overlay";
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
  { id: "appearance", label: "Appearance", icon: <Cog className="size-4" /> },
  { id: "editor", label: "Editor", icon: <Cog className="size-4" /> },
  { id: "ai", label: "AI assistant", icon: <Sparkles className="size-4" /> },
  { id: "account", label: "Account", icon: <User className="size-4" /> },
];

interface SectionProps {
  account?: string | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

const selectClass =
  "h-8 rounded-md border border-input bg-background px-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span>{label}</span>
      {children}
    </div>
  );
}

function Appearance() {
  return (
    <Group title="Theme">
      <ThemePicker />
    </Group>
  );
}

function Editor() {
  const { settings, update, reset } = useSettings();
  return (
    <Group title="Editor">
      <Row label="Font size">
        <select className={selectClass} value={settings.fontSize} onChange={(e) => update({ fontSize: Number(e.target.value) as 12 | 13 | 14 })}>
          <option value={12}>12 px</option>
          <option value={13}>13 px</option>
          <option value={14}>14 px</option>
        </select>
      </Row>
      <Row label="Tab size">
        <select className={selectClass} value={settings.tabSize} onChange={(e) => update({ tabSize: Number(e.target.value) as 2 | 4 })}>
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
        </select>
      </Row>
      <Row label="Line numbers">
        <input type="checkbox" className="size-4 accent-primary" checked={settings.lineNumbers} onChange={(e) => update({ lineNumbers: e.target.checked })} />
      </Row>
      <Row label="Highlight active line">
        <input type="checkbox" className="size-4 accent-primary" checked={settings.activeLine} onChange={(e) => update({ activeLine: e.target.checked })} />
      </Row>
      <Button variant="outline" size="sm" className="self-start" onClick={reset}>
        Reset to defaults
      </Button>
    </Group>
  );
}

function AiAssistant() {
  const { settings, update } = useSettings();
  const { ai } = settings;
  const promptId = useId();
  const setAi = (patch: Partial<typeof ai>) => update({ ai: { ...ai, ...patch } });
  return (
    <Group title="AI assistant">
      <Row label="Model">
        <select className={selectClass} value={ai.model} onChange={(e) => setAi({ model: e.target.value as AiModelId })}>
          {AI_MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Creativity">
        <select className={selectClass} value={ai.temperature} onChange={(e) => setAi({ temperature: Number(e.target.value) as 0 | 0.5 | 1 })}>
          <option value={0}>Precise (0)</option>
          <option value={0.5}>Balanced (0.5)</option>
          <option value={1}>Varied (1)</option>
        </select>
      </Row>
      <div className="flex flex-col gap-2">
        <Label htmlFor={promptId}>System prompt</Label>
        <Textarea id={promptId} rows={4} maxLength={500} value={ai.systemPrompt} onChange={(e) => setAi({ systemPrompt: e.target.value })} />
        <span className="text-xs text-muted-foreground">{ai.systemPrompt.length}/500</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Requests are sent only when your IDE connects a model. No API key is stored here.
      </p>
    </Group>
  );
}

function Account({ account, onSignIn, onSignOut }: SectionProps) {
  return (
    <Group title="Account">
      {account ? (
        <>
          <p className="text-sm text-muted-foreground">Signed in as {account}</p>
          {onSignOut && (
            <Button variant="outline" size="sm" className="self-start" onClick={onSignOut}>
              Sign out
            </Button>
          )}
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">You are not signed in.</p>
          {onSignIn && (
            <Button size="sm" className="self-start" onClick={onSignIn}>
              Sign in
            </Button>
          )}
        </>
      )}
    </Group>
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
    <div className="grid min-h-80 grid-cols-[11rem_1fr] gap-4">
      <nav aria-label="Settings sections" className="flex flex-col gap-0.5 border-r pr-2">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-current={s.id === current ? "true" : undefined}
            onClick={() => setCurrent(s.id)}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
              s.id === current && "bg-accent text-foreground",
            )}
          >
            {s.icon}
            <span>{s.label}</span>
          </button>
        ))}
      </nav>
      <div className="min-w-0">{renderSection(current, props)}</div>
    </div>
  );
}

/** Every section stacked in one column. */
function StackedLayout(props: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      {SECTIONS.map((s) => (
        <div key={s.id}>{renderSection(s.id, props)}</div>
      ))}
    </div>
  );
}

function FullPage({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="!inset-0 !top-0 !left-0 !h-dvh !max-h-none !w-screen !max-w-none !translate-x-0 !translate-y-0 flex flex-col gap-0 rounded-none p-0"
      >
        <DialogHeader className="flex-row items-center justify-between border-b px-5 py-3">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
          <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={onClose}>
            <X />
          </Button>
        </DialogHeader>
        {/* zoom scales the whole page to 75%; the content still fills the window width. */}
        <div className="flex-1 overflow-auto p-6" style={{ zoom: 0.75 }}>
          {children}
        </div>
      </DialogContent>
    </Dialog>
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
