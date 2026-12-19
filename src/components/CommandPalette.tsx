import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { Modal } from "./Overlay";

export interface PaletteItem {
  id: string;
  label: string;
  /** Shown on the right, for example a keyboard shortcut or a group name. */
  hint?: string;
  run: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: PaletteItem[];
  /** Placeholder text in the search box. */
  placeholder?: string;
  /** Dialog title. Default "Command palette". */
  title?: string;
}

/**
 * Scores how well `query` matches `text` as a subsequence. Higher is better;
 * null means no match. Matches at word starts and runs of letters score more.
 */
export function fuzzyScore(query: string, text: string): number | null {
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return 0;
  const t = text.toLowerCase();
  let qi = 0;
  let score = 0;
  let lastMatch = -2;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) {
      const atWordStart = i === 0 || " /._-".includes(t[i - 1]);
      score += (i === lastMatch + 1 ? 3 : 1) + (atWordStart ? 2 : 0);
      lastMatch = i;
      qi++;
    }
  }
  return qi === q.length ? score - t.length * 0.01 : null;
}

/** A search box over a list of commands. Enter runs the highlighted one. */
export function CommandPalette({
  open,
  onClose,
  items,
  placeholder = "Type a command…",
  title = "Command palette",
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  // Start fresh every time the palette opens.
  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const results = useMemo(() => {
    return items
      .map((item) => ({ item, score: fuzzyScore(query, item.label) }))
      .filter((r): r is { item: PaletteItem; score: number } => r.score !== null)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.item);
  }, [items, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const runItem = (item: PaletteItem | undefined) => {
    if (!item) return;
    onClose();
    item.run();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      runItem(results[active]);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} width={520}>
      <input
        className="w-full rounded-md border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/20"
        data-autofocus
        value={query}
        placeholder={placeholder}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded="true"
        aria-controls="palette-list"
        aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
        aria-label={placeholder}
      />
      <ul id="palette-list" className="mt-2.5 max-h-80 list-none overflow-auto p-0" role="listbox">
        {results.length === 0 && <li className="p-2.5 text-sm text-muted-foreground">No matching commands</li>}
        {results.map((item, i) => (
          <li
            key={item.id}
            id={`palette-${item.id}`}
            role="option"
            aria-selected={i === active}
            className={`flex cursor-pointer justify-between gap-3 rounded-md px-2.5 py-2 text-sm${i === active ? " bg-primary/20" : ""}`}
            onMouseEnter={() => setActive(i)}
            onMouseDown={(e) => {
              e.preventDefault();
              runItem(item);
            }}
          >
            <span>{item.label}</span>
            {item.hint && <span className="font-mono text-xs text-muted-foreground">{item.hint}</span>}
          </li>
        ))}
      </ul>
    </Modal>
  );
}
