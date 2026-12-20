import { LineNumbers, EDITOR_LINE_HEIGHT, EDITOR_PADDING_TOP, type LineMarker, type LineNumberMode } from "./LineNumbers";
import { cn } from "@/lib/utils";
import { Minimap } from "./Minimap";
import { computeFoldRanges } from "./foldRanges";
import { completionsAt, type Completion } from "./autocomplete";
import {
  TypeScriptSession,
  bufferFileName,
  bareImports,
  toScriptPath,
  type Diagnostic,
  type HoverInfo,
  type SignatureInfo,
} from "../language/typescript";
import { tokenize, tokenLines, type Language } from "./highlight";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type UIEvent,
} from "react";

const TOKEN_CLASS = {
  comment: "text-[var(--syntax-comment)] italic",
  string: "text-[var(--syntax-string)]",
  number: "text-[var(--syntax-number)]",
  keyword: "text-[var(--syntax-keyword)]",
  type: "text-[var(--syntax-type)]",
  fn: "text-[var(--syntax-fn)]",
  heading: "text-[var(--syntax-keyword)] font-bold",
  bullet: "text-[var(--syntax-number)]",
} as const;

const INPUT_BASE =
  "relative min-w-0 flex-1 resize-none whitespace-pre overflow-auto border-0 bg-transparent p-2.5 px-3 m-0 font-[inherit] text-foreground outline-none caret-primary [tab-size:2] selection:bg-primary/30";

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
  /** Moves the caret to a line and scrolls it into view. Change `nonce` to repeat. */
  revealLine?: { line: number; nonce: number };
  /** Show the line-number gutter. Default true. */
  lineNumbers?: boolean;
  /** Highlight the line the caret is on. Default true. */
  activeLine?: boolean;
  /** Spaces per Tab stop, for display. Set with tabSize. */
  fontSize?: number;
  /** "absolute" (default) or "relative" numbers, relative to the caret line. */
  lineNumberMode?: LineNumberMode;
  /** Dots in the gutter, keyed by 1-based line, such as breakpoints or diagnostics. */
  gutterMarkers?: Partial<Record<number, LineMarker>>;
  /** Called with the 1-based line when the gutter is clicked. */
  onGutterClick?: (line: number) => void;
  /** Show a minimap on the right for overview and scrolling. Default false. */
  minimap?: boolean;
  /**
   * Fold blocks by indentation. A chevron in the gutter collapses a block.
   * While any block is folded the editor is read-only and shows the visible
   * lines only; unfold to edit. Default false.
   */
  folding?: boolean;
  /** Suggest words while typing. Words come from the text and from `completions`. Default false. */
  autocomplete?: boolean;
  /** Extra words to suggest first, such as language keywords. */
  completions?: readonly string[];
  /**
   * For ts and js files: suggest names from the TypeScript compiler, show the
   * signature of the call the caret is in, and show types on hover. The
   * TypeScript library loads the first time this is on. Default false.
   */
  intellisense?: boolean;
  /** Path of this file in the project, such as "src/main.ts". Relative imports resolve from it. */
  fileName?: string;
  /** Every file in the project, keyed by path, so imports and types across files resolve. Needs intellisense. */
  projectFiles?: Record<string, string>;
}

/** Lines to indent or outdent, from the selection start to its end. */
function selectedLineRange(text: string, start: number, end: number) {
  const lineStart = text.lastIndexOf("\n", start - 1) + 1;
  const endLookup = end > start && text[end - 1] === "\n" ? end - 1 : end;
  const lineEnd = text.indexOf("\n", endLookup);
  return { lineStart, lineEnd: lineEnd === -1 ? text.length : lineEnd };
}

/** The text with each diagnostic range underlined in a wavy line. */
function squiggleSegments(text: string, diagnostics: Diagnostic[]) {
  const sorted = [...diagnostics].sort((a, b) => a.start - b.start);
  const out: ReactNode[] = [];
  let pos = 0;
  sorted.forEach((d, i) => {
    const start = Math.max(pos, Math.min(d.start, text.length));
    const end = Math.min(text.length, start + Math.max(1, d.length));
    if (start > pos) out.push(text.slice(pos, start));
    if (end > start) {
      out.push(
        <span
          key={i}
          className={cn(
            "underline decoration-wavy underline-offset-4",
            d.severity === "error" ? "decoration-red-500" : "decoration-amber-400",
          )}
        >
          {text.slice(start, end)}
        </span>,
      );
    }
    pos = Math.max(pos, end);
  });
  if (pos < text.length) out.push(text.slice(pos));
  return out;
}

let charWidthCache: { font: string; width: number } | null = null;

/** Width of one monospace character in px, measured with the textarea's font. */
function charWidthOf(el: HTMLTextAreaElement): number {
  const font = getComputedStyle(el).font;
  if (charWidthCache?.font === font) return charWidthCache.width;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return 8;
  ctx.font = font;
  const width = ctx.measureText("0").width || 8;
  charWidthCache = { font, width };
  return width;
}

/** Offset in the text under a point in the textarea's box, or -1 past the text. */
function offsetAtPoint(el: HTMLTextAreaElement, x: number, y: number): number {
  const line = Math.floor((y - EDITOR_PADDING_TOP + el.scrollTop) / EDITOR_LINE_HEIGHT);
  const lines = el.value.split("\n");
  if (line < 0 || line >= lines.length) return -1;
  const column = Math.round((x - 12 + el.scrollLeft) / charWidthOf(el));
  const col = Math.min(Math.max(0, column), lines[line].length);
  let offset = 0;
  for (let i = 0; i < line; i++) offset += lines[i].length + 1;
  return offset + col;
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
  revealLine,
  lineNumbers = true,
  activeLine = true,
  fontSize = 13,
  lineNumberMode = "absolute",
  gutterMarkers,
  onGutterClick,
  minimap = false,
  folding = false,
  autocomplete = false,
  intellisense = false,
  fileName,
  projectFiles,
  completions = [],
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  // Caret to restore after an edit that changed the text programmatically.
  const pendingCursor = useRef<{ start: number; end: number } | null>(null);
  const [caretLine, setCaretLine] = useState(1);
  const [caretColumn, setCaretColumn] = useState(1);
  const [suggest, setSuggest] = useState<(Completion & { index: number }) | null>(null);
  const [session, setSession] = useState<TypeScriptSession | null>(null);
  const [signature, setSignature] = useState<SignatureInfo | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number; info: HoverInfo } | null>(null);
  const hoverOffset = useRef(-1);
  const [diagnostics, setDiagnostics] = useState<Diagnostic[]>([]);
  // Bumped when package types arrive, so the checks run again with them.
  const [packageTick, setPackageTick] = useState(0);
  const isScript = language === "ts" || language === "js";
  const scriptPath = useMemo(
    () => (fileName ? toScriptPath(fileName) : bufferFileName(language === "js" ? "js" : "ts")),
    [fileName, language],
  );
  const useIntelliSense = intellisense && isScript && session !== null;
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  // Scroll position as fractions, for the minimap slider.
  const [viewport, setViewport] = useState({ scrollFraction: 0, viewFraction: 1 });

  const lineCount = useMemo(() => value.split("\n").length, [value]);

  const readViewport = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    const range = el.scrollHeight - el.clientHeight;
    setViewport({
      scrollFraction: range > 0 ? el.scrollTop / range : 0,
      viewFraction: el.scrollHeight > 0 ? Math.min(1, el.clientHeight / el.scrollHeight) : 1,
    });
  }, []);

  useLayoutEffect(() => {
    readViewport();
  }, [value, readViewport]);

  // Re-read when the editor is resized, since that changes the visible share.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(readViewport);
    ro.observe(el);
    return () => ro.disconnect();
  }, [readViewport]);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (pendingCursor.current && el) {
      el.setSelectionRange(pendingCursor.current.start, pendingCursor.current.end);
      pendingCursor.current = null;
    }
  }, [value]);

  // Jump to a requested line (for example, a search result).
  useEffect(() => {
    const el = textareaRef.current;
    if (!revealLine || !el) return;
    const lines = el.value.split("\n");
    let offset = 0;
    for (let i = 0; i < Math.min(revealLine.line - 1, lines.length); i++) {
      offset += lines[i].length + 1;
    }
    el.focus({ preventScroll: true });
    el.setSelectionRange(offset, offset);
    el.scrollTop = Math.max(0, (revealLine.line - 1) * 21 - el.clientHeight / 3);
    report();
    // Only a new nonce is a new request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealLine?.nonce]);

  // Load the TypeScript service the first time intellisense is turned on.
  useEffect(() => {
    if (!intellisense || !isScript || session) return;
    let live = true;
    TypeScriptSession.create().then((s) => {
      if (live) setSession(s);
    });
    return () => {
      live = false;
    };
  }, [intellisense, isScript, session]);

  // Keep the TypeScript project in step with the other files the caller passes.
  useEffect(() => {
    if (useIntelliSense && session && projectFiles) session.syncFiles(projectFiles);
    // The hover cache refers to the old text or project, so look again on the next move.
    hoverOffset.current = -1;
  }, [useIntelliSense, session, projectFiles, value]);

  // Fetch the types of any package the files import.
  useEffect(() => {
    if (!useIntelliSense || !session) return;
    const names = new Set<string>(bareImports(value));
    for (const text of Object.values(projectFiles ?? {})) for (const name of bareImports(text)) names.add(name);
    if (names.size === 0) return;
    session.loadPackages([...names]).then((changed) => {
      if (changed) setPackageTick((t) => t + 1);
    });
  }, [useIntelliSense, session, value, projectFiles]);

  // Errors and warnings, rechecked a moment after the text stops changing.
  useEffect(() => {
    if (!useIntelliSense || !session) {
      setDiagnostics([]);
      return;
    }
    const timer = setTimeout(() => {
      setDiagnostics(session.diagnostics(scriptPath, value));
    }, 250);
    return () => clearTimeout(timer);
  }, [value, useIntelliSense, session, scriptPath, packageTick, projectFiles]);

  // Gutter dots for errors, added to any markers the caller passes.
  const effectiveMarkers = useMemo(() => {
    if (diagnostics.length === 0) return gutterMarkers;
    const merged: Partial<Record<number, LineMarker>> = { ...gutterMarkers };
    for (const d of diagnostics) {
      const line = value.slice(0, d.start).split("\n").length;
      merged[line] = d.severity === "error" ? "error" : (merged[line] ?? "warning");
    }
    return merged;
  }, [diagnostics, gutterMarkers, value]);

  const report = () => {
    const el = textareaRef.current;
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart);
    const line = before.split("\n").length;
    const column = before.length - before.lastIndexOf("\n");
    setCaretLine(line);
    setCaretColumn(column);
    if (useIntelliSense && session) {
      setSignature(session.signature(scriptPath, el.value, el.selectionStart));
    }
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
    readViewport();
  };

  const scrollToFraction = (fraction: number) => {
    const el = textareaRef.current;
    if (!el) return;
    el.scrollTop = fraction * Math.max(0, el.scrollHeight - el.clientHeight);
  };

  const refreshSuggestions = (text: string, caret: number, force = false) => {
    if (!autocomplete || readOnly) {
      setSuggest(null);
      return;
    }
    const found =
      useIntelliSense && session
        ? session.complete(scriptPath, text, caret)
        : completionsAt(text, caret, completions, { force });
    setSuggest(found ? { ...found, index: 0 } : null);
  };

  const acceptSuggestion = (item: string) => {
    if (!suggest) return;
    const next = value.slice(0, suggest.start) + item + value.slice(suggest.end);
    const pos = suggest.start + item.length;
    setSuggest(null);
    applyEdit(next, pos, pos);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const { selectionStart: start, selectionEnd: end } = el;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      onSave?.(value);
      return;
    }
    if (autocomplete && !readOnly && (e.ctrlKey || e.metaKey) && e.key === " ") {
      e.preventDefault();
      refreshSuggestions(value, start, true);
      return;
    }
    if (suggest && !readOnly) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        const count = suggest.items.length;
        setSuggest({ ...suggest, index: (suggest.index + step + count) % count });
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        acceptSuggestion(suggest.items[suggest.index]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setSuggest(null);
        return;
      }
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

  // Fold state. Only blocks that still exist in the text stay folded.
  const foldRanges = useMemo(
    () => (folding ? computeFoldRanges(value, tabSize) : new Map<number, number>()),
    [value, folding, tabSize],
  );
  const [foldedStarts, setFoldedStarts] = useState<Set<number>>(() => new Set());
  const activeFolds = useMemo(
    () => new Set([...foldedStarts].filter((s) => foldRanges.has(s))),
    [foldedStarts, foldRanges],
  );
  const hiddenLines = useMemo(() => {
    const hidden = new Set<number>();
    for (const s of activeFolds) {
      const end = foldRanges.get(s) ?? s;
      for (let k = s + 1; k <= end; k++) hidden.add(k);
    }
    return hidden;
  }, [activeFolds, foldRanges]);
  const toggleFold = (line: number) => {
    setFoldedStarts((prev) => {
      const next = new Set(prev);
      if (next.has(line)) next.delete(line);
      else next.add(line);
      return next;
    });
  };
  const foldable = useMemo(() => new Set(foldRanges.keys()), [foldRanges]);

  if (hiddenLines.size > 0) {
    // A textarea cannot hide lines, so folded text is shown read-only instead.
    const srcLines = value.split("\n");
    const tokenRows = language !== "plain" ? tokenLines(tokenize(value, language)) : null;
    const visible: number[] = [];
    for (let n = 1; n <= lineCount; n++) if (!hiddenLines.has(n)) visible.push(n);
    return (
      <div
        className="flex min-h-0 flex-1 overflow-auto bg-background font-mono leading-[21px] text-foreground"
        style={{ fontSize }}
        data-testid="folded-view"
      >
        {lineNumbers && (
          <LineNumbers
            lineCount={lineCount}
            visibleLines={visible}
            activeLine={caretLine}
            mode={lineNumberMode}
            markers={effectiveMarkers}
            onLineClick={onGutterClick}
            foldable={foldable}
            folded={activeFolds}
            onFoldToggle={toggleFold}
            className="sticky left-0 z-10 min-w-12 border-r bg-background py-0 text-right opacity-80"
          />
        )}
        <div className="min-w-0 flex-1 px-3 py-2.5 whitespace-pre [tab-size:2]">
          {visible.map((n) => {
            const row = tokenRows?.[n - 1];
            const end = activeFolds.has(n) ? foldRanges.get(n) : undefined;
            return (
              <div key={n} className="flex h-[21px] items-center">
                <span>
                  {row
                    ? row.map((t, j) => (
                        <span key={j} className={t.kind === "plain" ? undefined : TOKEN_CLASS[t.kind]}>
                          {t.text}
                        </span>
                      ))
                    : srcLines[n - 1]}
                </span>
                {end !== undefined && (
                  <button
                    type="button"
                    onClick={() => toggleFold(n)}
                    className="ml-2 rounded-sm bg-accent px-1.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    ⋯ {end - n} lines
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 bg-background font-mono leading-[21px]" style={{ fontSize }}>
      {lineNumbers && (
        <LineNumbers
          ref={gutterRef}
          lineCount={lineCount}
          activeLine={caretLine}
          mode={lineNumberMode}
          markers={effectiveMarkers}
          onLineClick={onGutterClick}
          foldable={foldable}
          folded={activeFolds}
          onFoldToggle={toggleFold}
          className="min-w-12 border-r py-0 text-right opacity-80"
        />
      )}
      <div className="relative flex min-w-0 flex-1 overflow-hidden">
        {activeLine && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[21px] bg-accent opacity-60"
          aria-hidden
          // 10px is the textarea's top padding; 21px is the line height.
          style={{ transform: `translateY(${10 + (caretLine - 1) * 21 - scrollTop}px)` }}
        />
        )}
        {language !== "plain" && (
          <pre
            className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-2.5 px-3 text-foreground [tab-size:2]"
            aria-hidden
            style={{ transform: `translate(${-scrollLeft}px, ${-scrollTop}px)` }}
          >
            {tokenLines(tokenize(value, language)).map((line, i) => (
              <div key={i} className="h-[21px]">
                {line.map((t, j) => (
                  <span key={j} className={t.kind === "plain" ? undefined : TOKEN_CLASS[t.kind]}>
                    {t.text}
                  </span>
                ))}
              </div>
            ))}
          </pre>
        )}
        {diagnostics.length > 0 && (
          <pre
            className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-2.5 px-3 text-transparent [tab-size:2]"
            aria-hidden
            data-testid="squiggles"
            style={{ transform: `translate(${-scrollLeft}px, ${-scrollTop}px)` }}
          >
            {squiggleSegments(value, diagnostics)}
          </pre>
        )}
        <textarea
          ref={textareaRef}
          className={`${INPUT_BASE}${language !== "plain" ? " text-transparent caret-primary" : ""}`}
          value={value}
          readOnly={readOnly}
          placeholder={placeholder}
          spellCheck={false}
          wrap="off"
          onChange={(e) => {
            onChange(e.target.value);
            report();
            refreshSuggestions(e.target.value, e.target.selectionStart);
          }}
          onKeyDown={handleKeyDown}
          onKeyUp={report}
          onClick={() => {
            report();
            setSuggest(null);
          }}
          onSelect={report}
          onScroll={handleScroll}
          onBlur={() => {
            setSuggest(null);
            setHover(null);
          }}
          onMouseMove={(e) => {
            if (!useIntelliSense || !session || !textareaRef.current) return;
            const el = textareaRef.current;
            const rect = el.getBoundingClientRect();
            const offset = offsetAtPoint(el, e.clientX - rect.left, e.clientY - rect.top);
            if (offset === hoverOffset.current) return;
            hoverOffset.current = offset;
            const info = offset >= 0 ? session.hover(scriptPath, el.value, offset) : null;
                  const problem = diagnostics.find((d) => offset >= d.start && offset <= d.start + d.length);
            const documentation = [problem && `${problem.severity}: ${problem.message}`, info?.documentation]
              .filter(Boolean)
              .join("\n\n");
            const shown = info ?? (problem ? { text: "", documentation: "" } : null);
            setHover(
              shown
                ? { x: e.clientX - rect.left, y: e.clientY - rect.top, info: { text: shown.text, documentation } }
                : null,
            );
          }}
          onMouseLeave={() => {
            hoverOffset.current = -1;
            setHover(null);
          }}
        />
        {hover && (
          <div
            data-testid="hover-info"
            className="pointer-events-none absolute z-20 max-w-md rounded-md border bg-popover px-2.5 py-1.5 font-mono text-xs text-popover-foreground shadow-md"
            style={{ left: hover.x + 8, top: hover.y + 16 }}
          >
            <div className="whitespace-pre-wrap">{hover.info.text}</div>
            {hover.info.documentation && (
              <div className="mt-1 font-sans whitespace-pre-wrap text-muted-foreground">{hover.info.documentation}</div>
            )}
          </div>
        )}
        {signature && !suggest && (
          <div
            data-testid="signature-help"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 truncate border-t bg-popover px-3 py-1 font-mono text-xs text-popover-foreground"
          >
            {signature.label}
            {signature.parameters[signature.activeParameter] && (
              <span className="ml-3 text-primary">{signature.parameters[signature.activeParameter]}</span>
            )}
          </div>
        )}
        {suggest && (
          <ul
            role="listbox"
            aria-label="Suggestions"
            data-testid="autocomplete"
            className="absolute z-20 max-h-52 min-w-40 overflow-auto rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-md"
            style={{
              top: EDITOR_PADDING_TOP + caretLine * EDITOR_LINE_HEIGHT - scrollTop,
              left: `calc(${Math.max(0, caretColumn - 1)}ch + 12px - ${scrollLeft}px)`,
            }}
          >
            {suggest.items.map((item, i) => (
              <li
                key={item}
                role="option"
                aria-selected={i === suggest.index}
                // Keep focus in the textarea while a suggestion is clicked.
                onMouseDown={(e) => {
                  e.preventDefault();
                  acceptSuggestion(item);
                }}
                className={cn(
                  "cursor-pointer rounded-sm px-2 py-0.5 font-mono",
                  i === suggest.index ? "bg-accent text-accent-foreground" : "hover:bg-accent/60",
                )}
              >
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
      {minimap && (
        <Minimap
          value={value}
          scrollFraction={viewport.scrollFraction}
          viewFraction={viewport.viewFraction}
          onScrollTo={scrollToFraction}
          className="self-stretch"
        />
      )}
    </div>
  );
}
