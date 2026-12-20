/// <reference types="vite/client" />

import type * as TS from "typescript";

/**
 * An in-browser TypeScript language service. It runs the real TypeScript
 * compiler API on the text in the editor, so completions, hover info and
 * signature help come from the actual types. Nothing is sent to a server.
 *
 * The TypeScript package and its standard library type files load on first
 * use. Until they have loaded, `TypeScriptSession.create()` is still pending
 * and the editor keeps its plain word suggestions.
 */

type TSModule = typeof TS;

/** Standard library files that the default target needs (ES2020 plus the DOM). */
const libFiles = import.meta.glob(
  [
    "/node_modules/typescript/lib/lib.es5.d.ts",
    "/node_modules/typescript/lib/lib.dom.d.ts",
    "/node_modules/typescript/lib/lib.es20{15,16,17,18,19,20}*.d.ts",
  ],
  { query: "?raw", import: "default" },
) as Record<string, () => Promise<string>>;

const LIB_DIR = "/lib/";
const DEFAULT_LIB = "lib.es2020.d.ts";

let sessionPromise: Promise<TypeScriptSession> | null = null;

export interface IntelliSenseCompletion {
  /** Names that match the text typed so far, best first. */
  items: string[];
  /** Offset where the word being completed starts. */
  start: number;
  /** Offset of the caret. */
  end: number;
}

export interface SignatureInfo {
  /** The full signature, for example "greet(name: string): string". */
  label: string;
  /** Index of the parameter the caret is in. */
  activeParameter: number;
  /** Parameter labels, in order, as they appear in the label. */
  parameters: string[];
  /** Documentation for the function, if any. */
  documentation: string;
}

export interface Diagnostic {
  /** Offset where the problem starts. */
  start: number;
  /** Characters the problem covers. */
  length: number;
  message: string;
  severity: "error" | "warning";
}

export interface HoverInfo {
  /** Type or declaration text, for example "const total: number". */
  text: string;
  /** Documentation from JSDoc, if any. */
  documentation: string;
}

export class TypeScriptSession {
  private readonly ts: TSModule;
  private readonly service: TS.LanguageService;
  private readonly files = new Map<string, { text: string; version: number }>();
  private readonly libs: Map<string, string>;

  private constructor(ts: TSModule, libs: Map<string, string>) {
    this.ts = ts;
    this.libs = libs;
    const options: TS.CompilerOptions = {
      allowJs: true,
      checkJs: false,
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.Preserve,
      strict: true,
      noEmit: true,
      lib: [DEFAULT_LIB, "lib.dom.d.ts"],
    };

    const host: TS.LanguageServiceHost = {
      getCompilationSettings: () => options,
      getScriptFileNames: () => [...this.files.keys()].filter((name) => SOURCE_FILE.test(name)),
      getScriptVersion: (fileName) => String(this.files.get(fileName)?.version ?? 0),
      getScriptSnapshot: (fileName) => {
        const text = this.files.get(fileName)?.text ?? this.libs.get(fileName);
        return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
      },
      getCurrentDirectory: () => "/",
      getDefaultLibFileName: () => LIB_DIR + DEFAULT_LIB,
      fileExists: (fileName) => this.files.has(fileName) || this.libs.has(fileName),
      readFile: (fileName) => this.files.get(fileName)?.text ?? this.libs.get(fileName),
    };
    this.service = ts.createLanguageService(host, ts.createDocumentRegistry());
  }

  /** Loads TypeScript and its library files once, then returns the shared session. */
  static create(): Promise<TypeScriptSession> {
    sessionPromise ??= (async () => {
      const [tsModule, ...libTexts] = await Promise.all([
        import("typescript"),
        ...Object.values(libFiles).map((load) => load()),
      ]);
      const ts = ((tsModule as { default?: TSModule }).default ?? tsModule) as TSModule;
      const libs = new Map<string, string>();
      Object.keys(libFiles).forEach((path, i) => {
        const name = path.slice(path.lastIndexOf("/") + 1);
        libs.set(LIB_DIR + name, libTexts[i]);
      });
      return new TypeScriptSession(ts, libs);
    })();
    return sessionPromise;
  }

  /** Sets the text of one file. `fileName` is a path such as "/buffer.ts". */
  /**
   * Makes the project match `files`: every listed file is set, and any other
   * source file from an earlier sync is removed. Keys are paths without a
   * leading slash, such as "src/utils.ts".
   */
  syncFiles(files: Record<string, string>) {
    const wanted = new Set<string>();
    for (const [path, text] of Object.entries(files)) {
      const name = toScriptPath(path);
      wanted.add(name);
      this.setFile(name, text);
    }
    for (const name of [...this.files.keys()]) {
      if (!wanted.has(name)) this.files.delete(name);
    }
  }

  /** Sets the text of one file. `fileName` is a path such as "/buffer.ts". */
  setFile(fileName: string, text: string) {
    const prev = this.files.get(fileName);
    if (prev && prev.text === text) return;
    this.files.set(fileName, { text, version: (prev?.version ?? 0) + 1 });
  }

  /** Completions at an offset. Only names that start with the typed prefix are kept. */
  complete(fileName: string, text: string, offset: number, limit = 8): IntelliSenseCompletion | null {
    this.setFile(fileName, text);
    let start = offset;
    while (start > 0 && /[A-Za-z0-9_$]/.test(text[start - 1])) start--;
    const prefix = text.slice(start, offset).toLowerCase();

    const info = this.service.getCompletionsAtPosition(fileName, offset, { includeCompletionsWithInsertText: false });
    if (!info) return null;
    const items = info.entries
      .map((e) => e.name)
      .filter((name) => name.toLowerCase().startsWith(prefix) && name !== text.slice(start, offset))
      .slice(0, limit);
    if (items.length === 0) return null;
    return { items, start, end: offset };
  }

  /** The type or declaration under an offset, with its JSDoc. */
  hover(fileName: string, text: string, offset: number): HoverInfo | null {
    this.setFile(fileName, text);
    const info = this.service.getQuickInfoAtPosition(fileName, offset);
    if (!info) return null;
    return {
      text: this.ts.displayPartsToString(info.displayParts),
      documentation: this.ts.displayPartsToString(info.documentation),
    };
  }

  /** Syntax and type errors in the file. Errors and warnings only. */
  diagnostics(fileName: string, text: string): Diagnostic[] {
    this.setFile(fileName, text);
    const ts = this.ts;
    const found = [
      ...this.service.getSyntacticDiagnostics(fileName),
      ...this.service.getSemanticDiagnostics(fileName),
    ];
    const out: Diagnostic[] = [];
    for (const d of found) {
      if (d.category !== ts.DiagnosticCategory.Error && d.category !== ts.DiagnosticCategory.Warning) continue;
      out.push({
        start: d.start ?? 0,
        length: d.length ?? 0,
        message: ts.flattenDiagnosticMessageText(d.messageText, "\n"),
        severity: d.category === ts.DiagnosticCategory.Error ? "error" : "warning",
      });
    }
    return out;
  }

  /** The function signature the caret is inside, if any. */
  signature(fileName: string, text: string, offset: number): SignatureInfo | null {
    this.setFile(fileName, text);
    const help = this.service.getSignatureHelpItems(fileName, offset, undefined);
    if (!help || help.items.length === 0) return null;
    const item = help.items[help.selectedItemIndex] ?? help.items[0];
    const parameters = item.parameters.map((p) => this.ts.displayPartsToString(p.displayParts));
    const label = [
      ...item.prefixDisplayParts,
      ...item.parameters.flatMap((p, i) =>
        i === 0 ? p.displayParts : [...item.separatorDisplayParts, ...p.displayParts],
      ),
      ...item.suffixDisplayParts,
    ];
    return {
      label: this.ts.displayPartsToString(label),
      activeParameter: help.argumentIndex,
      parameters,
      documentation: this.ts.displayPartsToString(item.documentation),
    };
  }
}

const SOURCE_FILE = /\.(d\.ts|ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;

/** Turns a project path such as "src/utils.ts" into the service's "/src/utils.ts". */
export function toScriptPath(path: string): string {
  return "/" + path.replace(/^\/+/, "");
}

/** File name the editor uses when it has no path, from the language. */
export function bufferFileName(language: "ts" | "js"): string {
  return language === "ts" ? "/buffer.ts" : "/buffer.js";
}
