const assert = require('node:assert/strict');
const { readdir } = require('node:fs/promises');
const { chromium } = require('playwright');
const { serve } = require('./navigation-smoke.cjs');

const routes = ['home', 'experience', 'projects', 'skills', 'networking', 'reading', 'hobbies', 'contact'];
const desktop = [768, 1024, 1440, 1920];
const mobile = [320, 375];
const intersects = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x &&
  a.y < b.y + b.height && a.y + a.height > b.y;

async function themeIs(page, theme) {
  await page.waitForFunction(theme => document.documentElement.dataset.theme === theme &&
    getComputedStyle(document.documentElement).colorScheme === theme, theme);
  const button = page.locator('.mk-theme-toggle');
  assert.equal(await button.getAttribute('aria-label'),
    theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  assert.equal(await page.locator('meta[name="theme-color"]').count(), 1);
}
async function main() {
  const live = process.env.THEME_BASE_URL;
  const server = live ? null : await serve();
  const base = live || 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    for (const width of live ? [375, 1440] : [...mobile, ...desktop]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark',
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const routeUrl = route => base + '/?layout-resize=1#' + route;
      await page.goto(routeUrl('home'), { waitUntil: 'domcontentloaded' });
      await themeIs(page, 'light');
      const button = page.locator('.mk-theme-toggle');
      const emblem = await button.boundingBox();
      assert.ok(emblem.width >= 44 && emblem.height >= 44);
      if (width >= 768) {
        assert.equal(await button.evaluate(el => getComputedStyle(el, '::before').width), '36px');
        assert.equal(await button.evaluate(el => getComputedStyle(el, '::before').height), '23px');
      }
      const cluster = await page.locator('.mk-theme-cluster').boundingBox();
      const navigation = page.locator('#apple-navlinks:visible,.mk-mobile-menu-button:visible').first();
      await navigation.waitFor({ state: 'visible' });
      const navBox = await navigation.boundingBox();
      if (navBox) assert.ok(!intersects(cluster, navBox), 'Theme controls intersect navigation at ' + width);
      const retro = page.locator('.tv-effects-toggle');
      const effects = await retro.count() ? await retro.boundingBox() : null;
      if (effects) {
        assert.equal(await button.locator('xpath=ancestor::header[contains(@class,"apple-topbar")]').count(), 1);
        assert.ok(emblem.x >= effects.x + effects.width, 'Theme emblem should sit after retro effects at ' + width);
        assert.ok(Math.abs(emblem.y + emblem.height / 2 - effects.y - effects.height / 2) <= 2,
          'Theme and retro controls should share a centerline at ' + width);
        if (navBox) assert.ok(effects.x >= navBox.x + navBox.width - 1, 'Retro controls overlap navigation at ' + width);
      } else if (navBox) {
        assert.ok(emblem.x + emblem.width <= navBox.x, 'Theme emblem should sit next to the mobile menu at ' + width);
      }

      await button.click();
      await themeIs(page, 'dark');
      const homeSurface = page.locator(width >= 768 ? '.tv-page-home' : '#main-content');
      assert.equal(await homeSurface.evaluate(el => getComputedStyle(el).backgroundColor),
        'rgb(23, 16, 31)', 'Home gutters need a dark surface at ' + width);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await themeIs(page, 'dark');
      if ([375,1440].includes(width)) {
        for (const route of routes) {
          await page.goto(routeUrl(route), { waitUntil: 'domcontentloaded' });
          await themeIs(page, 'dark');
          await button.click();
          await themeIs(page, 'light');
          await button.click();
          await themeIs(page, 'dark');
        }
        for (const file of (await readdir('writings')).filter(file => file.endsWith('.html'))) {
          await page.goto(base + '/writings/' + file, { waitUntil: 'domcontentloaded' });
          await themeIs(page, 'dark');
          await button.focus();
          await page.keyboard.press('Space');
          await themeIs(page, 'light');
          await button.click();
        }
        await page.getByRole('link', { name: /Back to My Writings/ }).click();
        await page.locator('#mk-lit-tab-writing[aria-selected="true"]').waitFor();
        await themeIs(page, 'dark');
        const other = await context.newPage();
        await other.goto(routeUrl('home'), { waitUntil: 'domcontentloaded' });
        await themeIs(other, 'dark');
        await button.click();
        await themeIs(other, 'light');
        await other.close();
      }
      assert.deepEqual(errors, []);
      await context.close();
      console.log('PASS at ' + width + 'px');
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
