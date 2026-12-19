import { tokenize, tokenLines, type Language } from "./highlight";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type UIEvent,
} from "react";

export interface CursorPosition {
  /** 1-based line number. */
  line: number;
  /** 1-based column. */
  column: number;
  /** Characters currently selected. */
  selected: number;
}

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  /** Spaces inserted by Tab. Default 2. */
  tabSize?: number;
  placeholder?: string;
  /** Called on Ctrl/Cmd+S. */
  onSave?: (value: string) => void;
  /** Called whenever the caret or selection moves. */
  onCursorChange?: (position: CursorPosition) => void;
  /** Syntax colors. Default "plain" (no highlighting). */
  language?: Language;
}

/** Lines to indent or outdent, from the selection start to its end. */
function selectedLineRange(text: string, start: number, end: number) {
  const lineStart = text.lastIndexOf("\n", start - 1) + 1;
  const endLookup = end > start && text[end - 1] === "\n" ? end - 1 : end;
  const lineEnd = text.indexOf("\n", endLookup);
  return { lineStart, lineEnd: lineEnd === -1 ? text.length : lineEnd };
}

/**
 * A code editor with a line-number gutter and an active-line highlight.
 * Tab and Shift+Tab indent and outdent, Enter keeps the indentation, and
 * Ctrl/Cmd+S calls onSave.
 */
export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  tabSize = 2,
  placeholder,
  onSave,
  onCursorChange,
  language = "plain",
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  // Caret to restore after an edit that changed the text programmatically.
  const pendingCursor = useRef<{ start: number; end: number } | null>(null);
  const [caretLine, setCaretLine] = useState(1);
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const lineCount = useMemo(() => value.split("\n").length, [value]);
  const lineNumbers = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1),
    [lineCount],
  );

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (pendingCursor.current && el) {
      el.setSelectionRange(pendingCursor.current.start, pendingCursor.current.end);
      pendingCursor.current = null;
    }
  }, [value]);

  const report = () => {
    const el = textareaRef.current;
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart);
    const line = before.split("\n").length;
    const column = before.length - before.lastIndexOf("\n");
    setCaretLine(line);
    onCursorChange?.({
      line,
      column,
      selected: el.selectionEnd - el.selectionStart,
    });
  };

  const applyEdit = (next: string, start: number, end: number) => {
    pendingCursor.current = { start, end };
    onChange(next);
  };

  const handleScroll = (e: UIEvent<HTMLTextAreaElement>) => {
    const top = e.currentTarget.scrollTop;
    if (gutterRef.current) gutterRef.current.scrollTop = top;
    setScrollTop(top);
    setScrollLeft(e.currentTarget.scrollLeft);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const { selectionStart: start, selectionEnd: end } = el;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      onSave?.(value);
      return;
    }
    if (readOnly) return;

    if (e.key === "Tab") {
      e.preventDefault();
      const indent = " ".repeat(tabSize);
      const multiLine = value.slice(start, end).includes("\n");

      if (e.shiftKey) {
        // Remove one indent from each selected line.
        const { lineStart, lineEnd } = selectedLineRange(value, start, end);
        const block = value.slice(lineStart, lineEnd);
        let removedFirst = 0;
        let removedTotal = 0;
        const outdented = block
          .split("\n")
          .map((line, i) => {
            const match = line.match(new RegExp(`^ {1,${tabSize}}`));
            const n = match ? match[0].length : 0;
            if (i === 0) removedFirst = n;
            removedTotal += n;
            return line.slice(n);
          })
          .join("\n");
        const next = value.slice(0, lineStart) + outdented + value.slice(lineEnd);
        applyEdit(
          next,
          Math.max(lineStart, start - removedFirst),
          Math.max(lineStart, end - removedTotal),
        );
        return;
      }

      if (multiLine) {
        // Indent every selected line.
        const { lineStart, lineEnd } = selectedLineRange(value, start, end);
        const block = value.slice(lineStart, lineEnd);
        const indented = block
          .split("\n")
          .map((line) => indent + line)
          .join("\n");
        const count = block.split("\n").length;
        applyEdit(
          value.slice(0, lineStart) + indented + value.slice(lineEnd),
          start + indent.length,
          end + indent.length * count,
        );
        return;
      }

      const next = value.slice(0, start) + indent + value.slice(end);
      applyEdit(next, start + indent.length, start + indent.length);
      return;
    }

    if (e.key === "Enter" && start === end) {
      // Keep the current line's indentation on the new line.
      e.preventDefault();
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const indentMatch = value.slice(lineStart, start).match(/^[ \t]*/);
      const indentStr = indentMatch ? indentMatch[0] : "";
      const insert = "\n" + indentStr;
      const next = value.slice(0, start) + insert + value.slice(end);
      applyEdit(next, start + insert.length, start + insert.length);
    }
  };

  return (
    <div className="editor">
      <div className="editor__gutter" ref={gutterRef} aria-hidden>
        {lineNumbers.map((n) => (
          <div
            key={n}
            className={n === caretLine ? "editor__line-no editor__line-no--active" : "editor__line-no"}
          >
            {n}
          </div>
        ))}
      </div>
      <div className="editor__content">
        <div
          className="editor__active-line"
          aria-hidden
          // 10px is the textarea's top padding; 21px is the line height.
          style={{ transform: `translateY(${10 + (caretLine - 1) * 21 - scrollTop}px)` }}
        />
        {language !== "plain" && (
          <pre
            className="editor__highlight"
            aria-hidden
            style={{ transform: `translate(${-scrollLeft}px, ${-scrollTop}px)` }}
          >
            {tokenLines(tokenize(value, language)).map((line, i) => (
              <div key={i} className="editor__hl-line">
                {line.map((t, j) => (
                  <span key={j} className={t.kind === "plain" ? undefined : `tok tok--${t.kind}`}>
                    {t.text}
                  </span>
                ))}
              </div>
            ))}
          </pre>
        )}
        <textarea
          ref={textareaRef}
          className={language !== "plain" ? "editor__input editor__input--highlighted" : "editor__input"}
          value={value}
          readOnly={readOnly}
          placeholder={placeholder}
          spellCheck={false}
          wrap="off"
          onChange={(e) => {
            onChange(e.target.value);
            report();
          }}
          onKeyDown={handleKeyDown}
          onKeyUp={report}
          onClick={report}
          onSelect={report}
          onScroll={handleScroll}
        />
      </div>
    </div>
  );
}
