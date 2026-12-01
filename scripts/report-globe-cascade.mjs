import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const directories = process.argv.slice(2);
if (!directories.length) throw new Error('Pass one or more capture directories');
const rows = new Map();
function precedence(a, b) {
  for (let i = 0; i < a.rank.length; i++) {
    if (a.rank[i] !== b.rank[i]) return a.rank[i] - b.rank[i];
  }
  return 0;
}
for (const directory of directories) {
  for (const file of (await readdir(directory)).filter(file => file.endsWith('-rules.json'))) {
    const nodes = JSON.parse(await readFile(join(directory, file), 'utf8'));
    for (const node of nodes) {
      const properties = new Map();
      const record = (declaration, file, media, selector, specificity, order, line) => {
        if (declaration.disabled || declaration.parsedOk === false) return;
        const rank = [Number(!!declaration.important), ...specificity, order];
        const property = declaration.name;
        const entries = properties.get(property) || [];
        entries.push({ file, line, media, selector, property, value: declaration.value, rank });
        properties.set(property, entries);
      };
      for (const rule of node.rules) {
        if (!rule.file || rule.origin === 'user-agent') continue;
        const match = rule.matchingSelectors.map(i => rule.selectors[i])
          .filter(selector => selector.specificity).sort((a,b) =>
            b.specificity.a - a.specificity.a || b.specificity.b - a.specificity.b || b.specificity.c - a.specificity.c)[0];
        if (!match) continue;
        const {a,b,c} = match.specificity;
        rule.declarations.forEach((declaration, i) => record(declaration,
          new URL(rule.file).pathname.slice(1) || 'index.html', rule.media.join(', '), match.text, [0,a,b,c], rule.order * 1000 + i, rule.line));
      }
      node.inlineStyle?.cssProperties.filter(property => property.range)
        .forEach((declaration, i) => record(declaration, 'Runtime', '', node.element, [1,0,0,0], i, 0));
      for (const entries of properties.values()) {
        entries.sort((a,b) => precedence(b,a));
        for (const [i, entry] of entries.entries()) {
          const row = [entry.file + ':' + entry.line, entry.media, entry.selector, entry.property + ': ' + entry.value, entry.rank[0] ? 'yes' : 'no'];
          const key = JSON.stringify(row);
          const stats = rows.get(key) || { row, won: 0, duplicates: 0, lost: 0 };
          if (!i) stats.won++;
          else if (entry.value === entries[0].value) stats.duplicates++;
          else stats.lost++;
          rows.set(key, stats);
        }
      }
    }
  }
}
const winners = new Map();
for (const {row, won} of rows.values()) {
  if (!won) continue;
  const property = row[3].split(': ')[0];
  const key = row[2] + '\n' + property;
  winners.set(key, (winners.get(key) || new Set()).add(row[3]));
}
console.log('## Matched author declarations\n');
console.log('CDP lines refer to the baseline stylesheet. Each classification compares declarations of the same named property. Shorthands, inheritance and untested states require a browser comparison before removal.\n');
console.log('| File and line | Media | Selector | Property | Important | Class | Action |');
console.log('| --- | --- | --- | --- | --- | --- | --- |');
const format = value => value.replaceAll('|','&#124;').replaceAll('\n',' ');
for (const {row, won, duplicates, lost} of [...rows.values()].sort((a,b) => a.row[0].localeCompare(b.row[0], undefined, { numeric: true }))) {
  const key = row[2] + '\n' + row[3].split(': ')[0];
  const classification = won ? (lost || winners.get(key)?.size > 1 ? 'CONFLICT' : 'WINNER') : lost ? 'LOSER' : 'DUPLICATE';
  console.log('| ' + [...row, classification, 'Check parity before editing'].map(format).join(' | ') + ' |');
}
