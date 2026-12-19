import * as React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Height of one editor line in px. The editor and the gutter must agree on it. */
export const EDITOR_LINE_HEIGHT = 21;
/** Top padding of the editor text area in px. The gutter uses the same offset. */
export const EDITOR_PADDING_TOP = 10;

export type LineMarker = "breakpoint" | "error" | "warning" | "added" | "modified" | "removed";

export type LineNumberMode = "absolute" | "relative";

const MARKER_CLASS: Record<LineMarker, string> = {
  breakpoint: "bg-red-500",
  error: "bg-red-500",
  warning: "bg-amber-400",
  added: "bg-emerald-500",
  modified: "bg-sky-400",
  removed: "bg-red-400",
};

/**
 * The label for one line. In relative mode the active line shows its own
 * number and every other line shows how far away it is, which helps when you
 * use motion keys such as 5j to move.
 */
export function lineNumberLabel(line: number, active: number, mode: LineNumberMode = "absolute"): string {
  if (mode === "absolute" || line === active) return String(line);
  return String(Math.abs(line - active));
}

/** Width of the gutter in characters, from the widest number it has to show. */
export function gutterDigits(lineCount: number): number {
  return Math.max(3, String(lineCount).length);
}

export interface LineNumbersProps {
  /** Number of lines in the document. */
  lineCount: number;
  /** The line the caret is on, 1-based. */
  activeLine: number;
  mode?: LineNumberMode;
  /** Markers keyed by 1-based line number. */
  markers?: Partial<Record<number, LineMarker>>;
  /** Called with the 1-based line when the gutter is clicked, for example to toggle a breakpoint. */
  onLineClick?: (line: number) => void;
  /** Ref to the gutter element. The editor sets its scrollTop to match the text. */
  ref?: React.Ref<HTMLDivElement>;
  className?: string;
  /** Lines to show, 1-based and in order. Default every line from 1 to lineCount. */
  visibleLines?: number[];
  /** Start lines of blocks that can fold. Each gets a chevron. */
  foldable?: ReadonlySet<number>;
  /** Start lines of blocks that are folded now. Their chevron points right. */
  folded?: ReadonlySet<number>;
  /** Called with the start line when its chevron is clicked. */
  onFoldToggle?: (line: number) => void;
}

/**
 * A line-number gutter that sits beside a code editor. It shows absolute or
 * relative numbers, a marker dot per line (breakpoints, diagnostics, changes),
 * and calls onLineClick when a line is clicked.
 */
export function LineNumbers({
  lineCount,
  activeLine,
  mode = "absolute",
  markers,
  onLineClick,
  ref,
  className,
  visibleLines,
  foldable,
  folded,
  onFoldToggle,
}: LineNumbersProps) {
  const allLines = React.useMemo(() => Array.from({ length: lineCount }, (_, i) => i + 1), [lineCount]);
  const lines = visibleLines ?? allLines;
  const digits = gutterDigits(lineCount);
  return (
    <div
      ref={ref}
      aria-hidden
      data-testid="line-numbers"
      className={cn(
        "relative shrink-0 select-none overflow-hidden border-r font-mono text-muted-foreground",
        className,
      )}
      style={{ width: `calc(${digits}ch + 2.5rem)` }}
    >
      <div style={{ paddingTop: EDITOR_PADDING_TOP, paddingBottom: EDITOR_PADDING_TOP }}>
        {lines.map((n) => {
          const marker = markers?.[n];
          const active = n === activeLine;
          const canFold = foldable?.has(n) ?? false;
          const isFolded = folded?.has(n) ?? false;
          return (
            <div
              key={n}
              data-line={n}
              onClick={onLineClick ? () => onLineClick(n) : undefined}
              style={{ height: EDITOR_LINE_HEIGHT, lineHeight: `${EDITOR_LINE_HEIGHT}px` }}
              className={cn(
                "relative flex items-center justify-end pr-3 pl-5 tabular-nums",
                active && "text-foreground",
                onLineClick && "cursor-pointer hover:text-foreground",
              )}
            >
              {marker && (
                <span
                  data-marker={marker}
                  className={cn("absolute top-1/2 left-1.5 size-2 -translate-y-1/2 rounded-full", MARKER_CLASS[marker])}
                />
              )}
              {canFold && (
                <button
                  type="button"
                  data-fold={isFolded ? "closed" : "open"}
                  aria-label={isFolded ? `Unfold line ${n}` : `Fold line ${n}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onFoldToggle?.(n);
                  }}
                  className="absolute top-1/2 -left-0.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {isFolded ? <ChevronRight className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                </button>
              )}
              {lineNumberLabel(n, activeLine, mode)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
