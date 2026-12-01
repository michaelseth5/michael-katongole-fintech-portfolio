import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const [before, after] = process.argv.slice(2);
if (!before || !after) throw new Error('Pass the before and after capture directories');
const read = (directory, name) => readFile(join(directory, name));
const cases = JSON.parse(await read(before, 'captures.json'));
const actual = new Set(JSON.parse(await read(after, 'captures.json')));
const browser = await chromium.launch();
const failures = [];
const normalize = value => typeof value === 'string'
  ? value.replace(/http:\/\/127\.0\.0\.1:\d+\//g, '/') : value;
function sameValue(a, b, column) {
  if (column >= 2 && column < 6) return Math.abs(a - b) <= 1;
  if (column === 28) return Math.abs(Number(a) - Number(b)) <= .01;
  if (normalize(a) === normalize(b)) return true;
  if (!(column >= 8 && column <= 24 || [26, 31, 32].includes(column))) return false;
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const lengths = /-?(?:\d*\.)?\d+px\b/g;
  if (a.replace(lengths, 'px') !== b.replace(lengths, 'px')) return false;
  const x = a.match(lengths) || [];
  const y = b.match(lengths) || [];
  return x.every((value, i) => Math.abs(parseFloat(value) - parseFloat(y[i])) <= 1);
}
try {
  const page = await browser.newPage();
  for (const name of cases) {
    if (!actual.has(name)) {
      failures.push({ name, missing: true });
      continue;
    }
    const [a, b] = await Promise.all([before, after].map(async path =>
      JSON.parse(gunzipSync(await read(path, name + '.json.gz'))).filter(row => row[0] !== 'style')));
    let styles = Math.abs(a.length - b.length);
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      if (a[i].some((value, j) => !sameValue(value, b[i][j], j))) styles++;
    }
    const [first, second] = await Promise.all([before, after].map(path => read(path, name + '.png')));
    const pixels = first.equals(second) ? 0 : await page.evaluate(async images => {
      const data = await Promise.all(images.map(async png => {
        const image = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob());
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, image.width, image.height).data;
      }));
      if (data[0].length !== data[1].length) return -1;
      let differences = 0;
      for (let i = 0; i < data[0].length; i += 4) {
        if ([0, 1, 2].some(channel => Math.abs(data[0][i + channel] - data[1][i + channel]) > 3)) differences++;
      }
      return differences;
    }, [first.toString('base64'), second.toString('base64')]);
    if (styles || pixels) failures.push({ name, styles, pixels });
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ cases: cases.length, failures }, null, 2));
process.exitCode = Number(failures.length > 0);
