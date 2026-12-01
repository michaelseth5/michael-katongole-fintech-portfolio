import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [file, baseline, block] = process.argv.slice(2);
if (!file || !baseline) throw new Error('Usage: node scripts/audit-important.mjs FILE BASELINE [STYLE_ID]');
const original = readFileSync(file, 'utf8');
let start = 0;
let region = original;
if (file.endsWith('.html')) {
  const styles = [...original.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)];
  const selected = styles.find((match, i) => block === String(i + 1) ||
    [...match[1].matchAll(/\bid=(["'])(.*?)\1/gi)].some(id => id[2] === block));
  if (!selected) throw new Error('For HTML, pass a style ID or 1-based style block number');
  start = selected.index + selected[0].indexOf('>') + 1;
  region = selected[2];
}
const declarations = [...region.matchAll(/\/\*[\s\S]*?\*\/|!\s*important\b/gi)]
  .filter(match => match[0].startsWith('!')).map(match => [start + match.index, match[0].length]);
const approved = new Set();
const states = process.env.CSS_AUDIT_STATES_BASELINE;
const scratch = mkdtempSync(join(tmpdir(), 'fintech-css-candidate-'));
const pages = join(scratch, 'pages');
const interactions = join(scratch, 'states');
const run = (script, ...args) => spawnSync(process.execPath, [
  fileURLToPath(new URL(script, import.meta.url)), ...args
], { stdio: 'inherit' }).status === 0;
const apply = indices => {
  let source = original;
  for (const index of [...indices].sort((a, b) => b - a)) {
    const [offset, length] = declarations[index];
    source = source.slice(0, offset) + source.slice(offset + length);
  }
  writeFileSync(file, source);
};
let attempts = 0;
const budget = Number(process.env.CSS_AUDIT_ATTEMPTS || 12);
function bisect(indices) {
  if (!indices.length || attempts >= budget) return;
  attempts++;
  console.log('Checking ' + indices.length + ' declarations');
  apply(new Set([...approved, ...indices]));
  const pagesMatch = run('./capture-css-audit.mjs', pages) && run('./compare-css-audit.mjs', baseline, pages);
  const statesMatch = pagesMatch && (!states ||
    run('./capture-css-audit.mjs', interactions, 'states') &&
    run('./compare-css-audit.mjs', states, interactions));
  if (statesMatch) {
    for (const i of indices) approved.add(i);
  } else if (indices.length > 1) {
    const middle = Math.floor(indices.length / 2);
    bisect(indices.slice(0, middle));
    bisect(indices.slice(middle));
  }
}
try {
  bisect(declarations.map((_, i) => i));
} finally {
  apply(approved);
  rmSync(scratch, { recursive: true, force: true });
}
console.log('Verified removals: ' + approved.size + ' of ' + declarations.length);
