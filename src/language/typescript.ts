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

/** The compiler and standard library, loaded once and shared read-only by every session. */
let basePromise: Promise<{ ts: TSModule; libs: Map<string, string> }> | null = null;
/** Package type files, fetched once per page and shared by every session. */
const packageCache = new Map<string, Promise<Map<string, string> | null>>();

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
  private readonly packages = new Map<string, Promise<boolean>>();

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

  /**
   * Creates a session with its own project: its own files, packages and
   * checks. The compiler and library files load once and are shared, so a
   * new session is cheap to start after the first.
   */
  static async create(): Promise<TypeScriptSession> {
    basePromise ??= (async () => {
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
      return { ts, libs };
    })();
    const base = await basePromise;
    return new TypeScriptSession(base.ts, new Map(base.libs));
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
    let removed = false;
    for (const name of [...this.files.keys()]) {
      if (!wanted.has(name)) {
        this.files.delete(name);
        removed = true;
      }
    }
    // Imports that used a removed file are cached as resolved, so bump the rest to resolve them again.
    if (removed) for (const entry of this.files.values()) entry.version += 1;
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

  /**
   * Loads the types of packages that are imported but not yet loaded. Resolves
   * true when something new arrived, so the caller can re-check. A package that
   * fails to load is not retried in this session.
   */
  loadPackages(names: string[]): Promise<boolean> {
    const fresh = names.filter((name) => !this.packages.has(name));
    const loads = fresh.map((name) => {
      if (!packageCache.has(name)) {
        packageCache.set(
          name,
          fetchPackageTypes(name).catch((err: unknown) => {
            console.warn(`Could not load types for ${name}:`, err);
            return null;
          }),
        );
      }
      const load = packageCache.get(name)!.then((files) => {
        if (!files) return false;
        for (const [path, text] of files) this.libs.set(path, text);
        // TypeScript caches failed lookups per file, so bump every file to resolve again.
        for (const entry of this.files.values()) entry.version += 1;
        return true;
      });
      this.packages.set(name, load);
      return load;
    });
    return Promise.all(loads).then((results) => results.some(Boolean));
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

/** Limits for one package's type files, so a large package can't stall the page. */
const PACKAGE_MAX_FILES = 300;
const PACKAGE_MAX_BYTES = 4 * 1024 * 1024;
const TYPE_FILE = /\.d\.(ts|mts|cts)$/;

/** Package names that a source text imports, without relative paths or node: built-ins. */
export function bareImports(text: string): string[] {
  const names = new Set<string>();
  const pattern = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\(\s*|^\s*import\s*)["']([^"']+)["']/gm;
  for (const match of text.matchAll(pattern)) {
    const spec = match[1];
    if (spec.startsWith(".") || spec.startsWith("/") || spec.startsWith("node:")) continue;
    const parts = spec.split("/");
    names.add(spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]);
  }
  return [...names];
}

/** Where a package's types live in the in-browser file system. */
function typesRoot(name: string): string {
  if (!name.startsWith("@")) return `/node_modules/${name}`;
  return `/node_modules/@types/${name.slice(1).replace("/", "__")}`;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return (await res.json()) as T;
}

/**
 * Fetches a package's type files from jsDelivr. Returns virtual paths and text.
 * Falls back to @types/<name> when the package ships no .d.ts files.
 */
async function fetchPackageTypes(name: string): Promise<Map<string, string> | null> {
  const attempt = async (pkg: string, rootPath: string) => {
    const latest = await fetchJson<{ version: string }>(
      `https://data.jsdelivr.com/v1/packages/npm/${pkg}/resolved?specifier=latest`,
    );
    const listing = await fetchJson<{ files: { name: string; size: number }[] }>(
      `https://data.jsdelivr.com/v1/packages/npm/${pkg}@${latest.version}?structure=flat`,
    );
    const wanted = listing.files.filter((f) => f.name === "/package.json" || TYPE_FILE.test(f.name));
    if (!wanted.some((f) => TYPE_FILE.test(f.name))) return null;
    const total = wanted.reduce((sum, f) => sum + f.size, 0);
    if (wanted.length > PACKAGE_MAX_FILES || total > PACKAGE_MAX_BYTES) {
      throw new Error(`${pkg} has too many type files (${wanted.length}, ${total} bytes)`);
    }
    const out = new Map<string, string>();
    await Promise.all(
      wanted.map(async (f) => {
        const res = await fetch(`https://cdn.jsdelivr.net/npm/${pkg}@${latest.version}${f.name}`);
        if (!res.ok) throw new Error(`${res.status} ${f.name}`);
        out.set(rootPath + f.name, await res.text());
      }),
    );
    return out;
  };

  const own = await attempt(name, typesRoot(name));
  if (own) return own;
  if (name.startsWith("@")) return null;
  return attempt(`@types/${name}`, typesRoot(`@types/${name}`));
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
