import {
  useLayoutEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type UIEvent,
} from "react";

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  /** Spaces inserted by the Tab key. */
  tabSize?: number;
  placeholder?: string;
}

/**
 * A plain-text code editor with a line-number gutter.
 * Tab inserts spaces instead of moving focus.
 */
export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  tabSize = 2,
  placeholder,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  // Cursor position to restore after a Tab insert changes the value.
  const pendingCursor = useRef<number | null>(null);

  const lineCount = useMemo(() => value.split("\n").length, [value]);
  const lineNumbers = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1),
    [lineCount],
  );

  useLayoutEffect(() => {
    if (pendingCursor.current !== null && textareaRef.current) {
      textareaRef.current.setSelectionRange(
        pendingCursor.current,
        pendingCursor.current,
      );
      pendingCursor.current = null;
    }
  }, [value]);

  const handleScroll = (e: UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab" || readOnly) return;
    e.preventDefault();
    const el = e.currentTarget;
    const indent = " ".repeat(tabSize);
    const { selectionStart: start, selectionEnd: end } = el;
    const next = value.slice(0, start) + indent + value.slice(end);
    pendingCursor.current = start + tabSize;
    onChange(next);
  };

  return (
    <div className="editor">
      <div className="editor__gutter" ref={gutterRef} aria-hidden>
        {lineNumbers.map((n) => (
          <div key={n}>{n}</div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        className="editor__input"
        value={value}
        readOnly={readOnly}
        placeholder={placeholder}
        spellCheck={false}
        wrap="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
      />
    </div>
  );
}
