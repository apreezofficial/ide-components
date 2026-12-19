/** Characters that count as part of a word. */
const WORD_START = /[A-Za-z_$]/;
const WORD_CHAR = /[A-Za-z0-9_$]/;

export interface Completion {
  /** Matching words, best first. Never empty. */
  items: string[];
  /** Offset where the word being completed starts. */
  start: number;
  /** Offset of the caret, where the word being completed ends. */
  end: number;
}

/**
 * Words that start with the text before the caret. Suggestions come from
 * `extra` first (for example keywords), then from other words in the text.
 * Returns null when there is nothing to complete. Pass force to list
 * suggestions even with an empty prefix, as Ctrl+Space does.
 */
export function completionsAt(
  text: string,
  caret: number,
  extra: readonly string[] = [],
  { limit = 8, force = false }: { limit?: number; force?: boolean } = {},
): Completion | null {
  let start = caret;
  while (start > 0 && WORD_CHAR.test(text[start - 1])) start--;
  const prefix = text.slice(start, caret);
  if (!prefix && !force) return null;
  if (prefix && !WORD_START.test(prefix[0])) return null;

  const lower = prefix.toLowerCase();
  const seen = new Set<string>();
  const items: string[] = [];
  const add = (word: string) => {
    if (word === prefix || seen.has(word)) return;
    if (!word.toLowerCase().startsWith(lower)) return;
    seen.add(word);
    items.push(word);
  };

  for (const word of extra) add(word);
  for (const match of text.matchAll(/[A-Za-z_$][A-Za-z0-9_$]*/g)) {
    // Skip the word being typed, which would suggest itself.
    if (match.index === start) continue;
    add(match[0]);
  }

  if (items.length === 0) return null;
  return { items: items.slice(0, limit), start, end: caret };
}
