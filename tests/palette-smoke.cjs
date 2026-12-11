const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { serve } = require('./navigation-smoke.cjs');

const routes = [
  ['home', 'home', '.home-profile-name-text'],
  ['projects', 'project-details', '.sectionhead h2'],
  ['experience', 'experience', '.page-hero h1'],
  ['skills', 'skills', '.page-hero h1'],
  ['networking', 'networking', '.page-hero h1'],
  ['reading', 'listening-reading', '.page-hero h1'],
  ['hobbies', 'hobbies', '.page-hero h1'],
  ['contact', 'contact', '.page-hero h1'],
];

async function palette(page, id, heading) {
  return page.locator('#' + id).evaluate((section, heading) => {
    const paint = element => {
      const style = getComputedStyle(element);
      return [style.backgroundColor, style.backgroundImage, style.webkitTextFillColor];
    };
    const title = section.querySelector(heading);
    return { section: paint(section), title: title && paint(title) };
  }, heading);
}

async function main() {
  const server = process.env.NAV_BASE_URL ? null : await serve();
  const base = process.env.NAV_BASE_URL || 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch();
  try {
    for (const [hash, id, heading] of routes) {
      const wide = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      const narrow = await browser.newPage({ viewport: { width: 320, height: 900 }, reducedMotion: 'reduce' });
      const url = base + '/?layout-resize=1#' + hash;
      for (const page of [wide, narrow]) {
        await page.goto(url, { waitUntil: 'domcontentloaded' });
        await page.locator('#' + id).waitFor({ state: 'visible' });
      }
      const expected = await palette(wide, id, heading);
      assert.deepEqual(await palette(narrow, id, heading), expected, id + ' fresh at 320');
      for (const width of [1024, 768, 767, 375, 320, 1440]) {
        await wide.setViewportSize({ width, height: 900 });
        await wide.waitForFunction(width => document.documentElement.classList.contains('mobile-classic') === (width <= 767), width);
        await wide.locator('#' + id).waitFor({ state: 'visible' });
        assert.deepEqual(await palette(wide, id, heading), expected, id + ' resized to ' + width);
        if (hash === 'reading' && width === 375 && process.env.PALETTE_SCREENSHOT) {
          await wide.screenshot({ path: process.env.PALETTE_SCREENSHOT });
        }
      }
      await wide.context().close();
      await narrow.context().close();
      console.log(id + ' palette matched at all tested widths');
    }
  } finally {
    await browser.close();
    server?.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
