// Writes the tunables table into DESIGN.md, so that the code and the document cannot disagree.
import { readFileSync, writeFileSync } from 'node:fs';
import { TUNABLES } from '../src/data/tunables.js';

const rows = TUNABLES.map(
  (t) => `| \`${t.key}\` | ${t.group} | ${t.def} | ${t.min} | ${t.max} | ${t.effect} |`,
);
const table = [
  '| Key | Group | Default | Min | Max | Intended effect |',
  '| --- | --- | --- | --- | --- | --- |',
  ...rows,
].join('\n');

const path = new URL('../DESIGN.md', import.meta.url);
const doc = readFileSync(path, 'utf8');
const updated = doc.replace(
  /<!-- TUNABLES:START -->[\s\S]*<!-- TUNABLES:END -->/,
  `<!-- TUNABLES:START -->\n${table}\n<!-- TUNABLES:END -->`,
);
writeFileSync(path, updated);
console.log(`Wrote ${TUNABLES.length} tunables to DESIGN.md`);
