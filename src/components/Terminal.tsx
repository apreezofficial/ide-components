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
  prompt?: string;
}

/** An output log with a single-line command input at the bottom. */
export function Terminal({ lines, onCommand, prompt = "$" }: TerminalProps) {
  const [input, setInput] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);

  // Keep the newest line in view.
  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    const command = input.trim();
    setInput("");
    if (command) onCommand(command);
  };

  return (
    <div className="terminal">
      <div className="terminal__output" ref={outputRef}>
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
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Terminal input"
          spellCheck={false}
          autoComplete="off"
        />
      </div>
    </div>
  );
}
