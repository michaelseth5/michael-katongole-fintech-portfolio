import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const baselinePath = new URL('./important-budget.json', import.meta.url);
const files = execFileSync('git', ['ls-files', '-z', '*.css', '*.html'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const counts = Object.fromEntries(files.map(file => {
  const source = readFileSync(file, 'utf8');
  const css = file.endsWith('.html')
    ? [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(match => match[1]).join('\n') : source;
  const declarations = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return [file, (declarations.match(/!\s*important\b/gi) || []).length];
}));
if (process.argv.includes('--update')) {
  writeFileSync(baselinePath, JSON.stringify(counts, null, 2) + '\n');
} else {
  const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
  for (const [file, count] of Object.entries(counts)) {
    const budget = baseline[file] ?? 0;
    if (count > budget) {
      console.error(file + ': ' + count + ' !important declarations (budget ' + budget + ')');
      process.exitCode = 1;
    }
  }
}
console.log('Total !important declarations: ' + Object.values(counts).reduce((sum, count) => sum + count, 0));
