/**
 * A small regex-based highlighter. It is good enough for an editor preview:
 * it knows strings, comments, numbers, keywords, type names, function
 * calls, Markdown headings and list bullets. It is not a full parser.
 */

export type Language = "ts" | "js" | "json" | "md" | "plain";

export type TokenKind =
  | "plain"
  | "comment"
  | "string"
  | "number"
  | "keyword"
  | "type"
  | "fn"
  | "heading"
  | "bullet";

export interface Token {
  text: string;
  kind: TokenKind;
}

const JS_KEYWORDS = [
  "abstract", "as", "async", "await", "break", "case", "catch", "class", "const",
  "continue", "debugger", "default", "delete", "do", "else", "enum", "export",
  "extends", "false", "finally", "for", "from", "function", "if", "implements",
  "import", "in", "instanceof", "interface", "let", "new", "null", "of", "private",
  "protected", "public", "readonly", "return", "static", "super", "switch", "this",
  "throw", "true", "try", "type", "typeof", "undefined", "var", "void", "while",
  "yield",
].join("|");

const JS_PATTERN = [
  String.raw`(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)`,
  String.raw`(?<string>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60(?:\\.|[^\x60\\])*\x60)`,
  String.raw`(?<number>\b\d+(?:\.\d+)?\b)`,
  String.raw`(?<keyword>\b(?:${JS_KEYWORDS})\b)`,
  String.raw`(?<type>\b[A-Z][A-Za-z0-9_]*\b)`,
  String.raw`(?<fn>\b[a-z_$][\w$]*(?=\s*\())`,
].join("|");

const JSON_PATTERN = [
  String.raw`(?<string>"(?:\\.|[^"\\\n])*")`,
  String.raw`(?<number>-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)`,
  String.raw`(?<keyword>\b(?:true|false|null)\b)`,
].join("|");

const MD_PATTERN = [
  String.raw`(?<heading>^#{1,6}[^\n]*)`,
  String.raw`(?<bullet>^[ \t]*[-*+](?=[ \t]))`,
  String.raw`(?<string>\x60[^\x60\n]*\x60)`,
].join("|");

const PATTERNS: Record<Exclude<Language, "plain">, { source: string; flags: string }> = {
  ts: { source: JS_PATTERN, flags: "gm" },
  js: { source: JS_PATTERN, flags: "gm" },
  json: { source: JSON_PATTERN, flags: "gm" },
  md: { source: MD_PATTERN, flags: "gm" },
};

/** Splits text into colored tokens. The tokens, joined, give back the text. */
export function tokenize(text: string, language: Language): Token[] {
  if (language === "plain") return [{ text, kind: "plain" }];

  const { source, flags } = PATTERNS[language];
  // A fresh RegExp each call, so no lastIndex state is shared between calls.
  const re = new RegExp(source, flags);
  const tokens: Token[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match[0].length === 0) {
      re.lastIndex++;
      continue;
    }
    if (match.index > last) {
      tokens.push({ text: text.slice(last, match.index), kind: "plain" });
    }
    const group = Object.entries(match.groups ?? {}).find(([, v]) => v !== undefined);
    tokens.push({ text: match[0], kind: (group?.[0] as TokenKind) ?? "plain" });
    last = match.index + match[0].length;
  }
  if (last < text.length) tokens.push({ text: text.slice(last), kind: "plain" });
  return tokens;
}

/** Groups tokens into lines, so each line can be laid out on its own row. */
export function tokenLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const token of tokens) {
    token.text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, kind: token.kind });
    });
  }
  return lines;
}

/** The language for a file name, judged by its extension. */
export function languageFor(fileName: string | null | undefined): Language {
  if (!fileName) return "plain";
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "ts" || ext === "tsx") return "ts";
  if (ext === "js" || ext === "jsx" || ext === "mjs") return "js";
  if (ext === "json") return "json";
  if (ext === "md" || ext === "markdown") return "md";
  return "plain";
}
