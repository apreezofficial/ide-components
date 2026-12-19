import * as React from "react";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

/** Turn a keyboard event into a shortcut string such as "Ctrl+Shift+P", or null for modifier-only presses. */
export function shortcutFromEvent(e: KeyboardEvent | React.KeyboardEvent): string | null {
  const key = e.key;
  if (["Control", "Shift", "Alt", "Meta"].includes(key)) return null;
  const parts: string[] = [];
  if (e.ctrlKey) parts.push("Ctrl");
  if (e.metaKey) parts.push("Meta");
  if (e.altKey) parts.push("Alt");
  if (e.shiftKey) parts.push("Shift");
  const name = key.length === 1 ? key.toUpperCase() : key;
  parts.push(name);
  return parts.join("+");
}

export interface ShortcutRecorderProps {
  value: string | null;
  onValueChange: (shortcut: string | null) => void;
  label: string;
  className?: string;
}

/**
 * Records a key combination. Click it, then press the keys. Escape cancels,
 * and Backspace clears the binding. Plain keys need a modifier to be recorded.
 */
export function ShortcutRecorder({ value, onValueChange, label, className }: ShortcutRecorderProps) {
  const [recording, setRecording] = React.useState(false);

  React.useEffect(() => {
    if (!recording) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") return setRecording(false);
      if (e.key === "Backspace" || e.key === "Delete") {
        onValueChange(null);
        return setRecording(false);
      }
      const shortcut = shortcutFromEvent(e);
      if (!shortcut) return;
      const hasModifier = e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key);
      if (!hasModifier) return;
      onValueChange(shortcut);
      setRecording(false);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [recording, onValueChange]);

  const keys = value ? value.split("+") : [];
  return (
    <div className={cn("flex items-center justify-between gap-3 text-sm", className)}>
      <span>{label}</span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant={recording ? "default" : "outline"}
          size="sm"
          aria-label={`${label} shortcut`}
          onClick={() => setRecording((r) => !r)}
          className="min-w-28 justify-center"
        >
          {recording ? (
            <span>Press keys…</span>
          ) : keys.length ? (
            <KbdGroup>
              {keys.map((k) => (
                <Kbd key={k}>{k}</Kbd>
              ))}
            </KbdGroup>
          ) : (
            <span className="text-muted-foreground">Not set</span>
          )}
        </Button>
      </div>
    </div>
  );
}
