import { useMemo, useState } from "react";

export interface SearchDocument {
  id: string;
  title: string;
  content: string;
}

export interface SearchMatch {
  docId: string;
  title: string;
  /** 1-based line number. */
  line: number;
  text: string;
  /** Start and end of the first match on the line. */
  start: number;
  end: number;
}

export interface SearchPanelProps {
  documents: SearchDocument[];
  /** Called with the file and line when a result is clicked. */
  onOpenMatch: (docId: string, line: number) => void;
  /** Stop after this many results. Default 200. */
  maxResults?: number;
}

/** Finds every match across the documents. Pure, so it can be tested directly. */
export function searchDocuments(
  documents: SearchDocument[],
  query: string,
  options: { matchCase?: boolean; regex?: boolean; maxResults?: number } = {},
): { matches: SearchMatch[]; error: string | null } {
  if (!query) return { matches: [], error: null };
  const max = options.maxResults ?? 200;
  let pattern: RegExp;
  try {
    const flags = options.matchCase ? "g" : "gi";
    pattern = new RegExp(options.regex ? query : escapeRegExp(query), flags);
  } catch (err) {
    return { matches: [], error: (err as Error).message };
  }

  const matches: SearchMatch[] = [];
  for (const doc of documents) {
    const lines = doc.content.split("\n");
    for (let i = 0; i < lines.length; i++) {
      pattern.lastIndex = 0;
      const m = pattern.exec(lines[i]);
      // A zero-length regex match would never advance, so skip it.
      if (!m || m[0].length === 0) continue;
      matches.push({
        docId: doc.id,
        title: doc.title,
        line: i + 1,
        text: lines[i],
        start: m.index,
        end: m.index + m[0].length,
      });
      if (matches.length >= max) return { matches, error: null };
    }
  }
  return { matches, error: null };
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** A find-in-files panel. Results are grouped by file and open at the matching line. */
export function SearchPanel({ documents, onOpenMatch, maxResults = 200 }: SearchPanelProps) {
  const [query, setQuery] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const [regex, setRegex] = useState(false);

  const { matches, error } = useMemo(
    () => searchDocuments(documents, query, { matchCase, regex, maxResults }),
    [documents, query, matchCase, regex, maxResults],
  );

  const fileCount = new Set(matches.map((m) => m.docId)).size;

  return (
    <div className="search">
      <div className="search__row">
        <input
          className="search__input"
          value={query}
          placeholder="Search"
          aria-label="Search text"
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="button"
          className="search__toggle"
          aria-pressed={matchCase}
          title="Match case"
          onClick={() => setMatchCase((v) => !v)}
        >
          Aa
        </button>
        <button
          type="button"
          className="search__toggle"
          aria-pressed={regex}
          title="Use regular expression"
          onClick={() => setRegex((v) => !v)}
        >
          .*
        </button>
      </div>

      <div className="search__status" role="status">
        {error
          ? <span className="search__error">{error}</span>
          : query
            ? `${matches.length}${matches.length >= maxResults ? "+" : ""} results in ${fileCount} file${fileCount === 1 ? "" : "s"}`
            : "Type to search every open file"}
      </div>

      <ul className="search__list">
        {matches.map((m, i) => (
          <li key={`${m.docId}:${m.line}:${i}`}>
            <button
              type="button"
              className="search__result"
              onClick={() => onOpenMatch(m.docId, m.line)}
            >
              <span className="search__file">
                {m.title}:{m.line}
              </span>
              <span className="search__snippet">
                {m.text.slice(0, m.start)}
                <mark>{m.text.slice(m.start, m.end)}</mark>
                {m.text.slice(m.end)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
