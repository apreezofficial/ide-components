/**
 * Fold ranges from indentation. A line that is followed by more-indented lines
 * starts a block that runs until the indentation drops back. Works for any
 * language that uses indentation to nest, which covers most editor text.
 *
 * Returns a map from the 1-based start line to the 1-based last line of its
 * block. Blank lines never end a block and are never the start of one.
 */
export function computeFoldRanges(text: string, tabSize = 2): Map<number, number> {
  const lines = text.split("\n");
  const indents = lines.map((line) => {
    if (line.trim() === "") return -1;
    let width = 0;
    for (const ch of line) {
      if (ch === " ") width += 1;
      else if (ch === "\t") width += tabSize;
      else break;
    }
    return width;
  });

  const ranges = new Map<number, number>();
  for (let i = 0; i < lines.length; i++) {
    const indent = indents[i];
    if (indent < 0) continue;

    let next = i + 1;
    while (next < lines.length && indents[next] < 0) next++;
    if (next >= lines.length || indents[next] <= indent) continue;

    let last = next;
    for (let k = next; k < lines.length; k++) {
      if (indents[k] < 0) continue;
      if (indents[k] <= indent) break;
      last = k;
    }
    ranges.set(i + 1, last + 1);
  }
  return ranges;
}
