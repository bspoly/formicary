// Scores diary text for repetition. Prose that is correct but monotonous still fails.

const tokens = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
/** Numbers and compass points change, but a sentence with new numbers is still the same sentence. */
const shapeOf = (s) =>
  s
    .toLowerCase()
    .replace(/\d+/g, '#')
    .replace(/\b(north-east|north-west|south-east|south-west|north|south|east|west)\b/g, '@');

export function scoreEntries(entries) {
  const n = entries.length || 1;
  const shapes = new Map();
  const openers = new Map();
  const trigrams = new Map();
  const words = new Set();
  let wordTotal = 0;
  for (const e of entries) {
    const shape = shapeOf(e);
    shapes.set(shape, (shapes.get(shape) ?? 0) + 1);
    const t = tokens(e);
    const opener = t.slice(0, 2).join(' ');
    openers.set(opener, (openers.get(opener) ?? 0) + 1);
    for (const w of t) words.add(w);
    wordTotal += t.length;
    for (let k = 0; k + 2 < t.length; k++) {
      const tri = `${t[k]} ${t[k + 1]} ${t[k + 2]}`;
      trigrams.set(tri, (trigrams.get(tri) ?? 0) + 1);
    }
  }
  const counts = [...shapes.values()].sort((a, b) => b - a);
  const adjacentSame = entries.reduce(
    (c, e, k) => c + (k > 0 && shapeOf(e) === shapeOf(entries[k - 1]) ? 1 : 0),
    0,
  );
  const topOpener = Math.max(0, ...openers.values());
  const trigramTotal = [...trigrams.values()].reduce((a, b) => a + b, 0) || 1;
  const repeatedTrigrams = [...trigrams.values()].filter((v) => v > 3).reduce((a, b) => a + b, 0);
  const uniqueShare = shapes.size / n;
  const topShapeShare = (counts[0] ?? 0) / n;
  const topOpenerShare = topOpener / n;
  const repeatShare = repeatedTrigrams / trigramTotal;
  const vocabulary = words.size / Math.max(1, wordTotal);
  // 100 is a diary with no repetition at all. Each kind of repetition costs marks.
  const score =
    100 *
    (0.4 * uniqueShare +
      0.2 * (1 - topOpenerShare) +
      0.2 * (1 - repeatShare) +
      0.1 * (1 - topShapeShare) +
      0.1 * (1 - adjacentSame / n));
  return {
    entries: entries.length,
    score,
    uniqueShare,
    topShapeShare,
    topOpenerShare,
    repeatShare,
    vocabulary,
    adjacentSame,
    commonShapes: [...shapes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
    commonOpeners: [...openers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
  };
}
