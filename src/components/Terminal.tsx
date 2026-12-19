import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export interface TerminalLine {
  id: number;
  text: string;
  kind?: "input" | "output" | "error";
}

export interface TerminalProps {
  lines: TerminalLine[];
  /** Called with the command text when the user presses Enter. */
  onCommand: (command: string) => void;
  /** Called on Ctrl+L. The parent should clear `lines`. */
  onClear?: () => void;
  prompt?: string;
}

/**
 * An output log with a command input. Up and Down recall earlier commands,
 * and Ctrl+L clears the output. The terminal does not run anything itself.
 */
export function Terminal({ lines, onCommand, onClear, prompt = "$" }: TerminalProps) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  // -1 means "not browsing history"; otherwise an index into history.
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [draft, setDraft] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);

  // Keep the newest line in view.
  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const command = input.trim();
      setInput("");
      setHistoryIndex(-1);
      if (!command) return;
      setHistory((h) => (h[h.length - 1] === command ? h : [...h, command]));
      onCommand(command);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      if (historyIndex === -1) setDraft(input);
      const next = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex >= history.length - 1) {
        setHistoryIndex(-1);
        setInput(draft);
      } else {
        setHistoryIndex(historyIndex + 1);
        setInput(history[historyIndex + 1]);
      }
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      onClear?.();
    }
  };

  return (
    <div className="terminal">
      <div className="terminal__output" ref={outputRef} aria-live="polite">
        {lines.map((line) => (
          <div
            key={line.id}
            className={`terminal__line terminal__line--${line.kind ?? "output"}`}
          >
            {line.text}
          </div>
        ))}
      </div>
      <div className="terminal__prompt">
        <span aria-hidden>{prompt}</span>
        <input
          className="terminal__input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setHistoryIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          aria-label="Terminal input"
          spellCheck={false}
          autoComplete="off"
        />
      </div>
    </div>
  );
}
