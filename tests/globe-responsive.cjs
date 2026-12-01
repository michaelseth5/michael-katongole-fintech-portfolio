const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { serve } = require('./navigation-smoke.cjs');

const globeRequest = /globe\.gl|countries\.geojson|\/api\/financial|mobile-globe|earth-blue/i;

async function ready(page, shown) {
  await page.waitForFunction(shown => {
    const root = document.documentElement;
    const count = document.querySelectorAll('#financial-globe canvas').length;
    const home = document.querySelector('.tv-page.is-active #home, .mk-mobile-ready #home[data-mk-active]');
    return home && root.classList.contains('mk-no-globe') === !shown &&
      count === Number(shown) && (shown || !document.querySelector('#home .mk-home-right'));
  }, shown);
  const size = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  assert.ok(size <= 1, 'Horizontal document overflow');
}

async function checkWrapperSizes(browser, base) {
  const samples = [
    [375, null], [900, null], [1024, [383, 306]],
    [1280, [482, 386]], [1440, [546, 423]],
  ];
  for (const [width, expected] of samples) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    try {
      await page.goto(base + '/?layout-resize=1#home', { waitUntil: 'domcontentloaded' });
      await ready(page, Boolean(expected));
      if (expected) {
        const { width: actualWidth, height } = await page.locator('#home .globe-wrap').boundingBox();
        assert.ok(Math.abs(actualWidth - expected[0]) <= 1, 'Globe width at ' + width + ': ' + actualWidth);
        assert.ok(Math.abs(height - expected[1]) <= 1, 'Globe height at ' + width + ': ' + height);
      }
    } finally {
      await page.context().close();
    }
  }
}

async function main() {
  const live = process.env.GLOBE_URL;
  const server = live ? null : await serve();
  const base = live || 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    if (!live) await checkWrapperSizes(browser, base);
    for (const width of [375, 900, live ? 1440 : 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      try {
        const requests = [], errors = [], warnings = [];
        page.on('request', request => {
          if (globeRequest.test(request.url())) requests.push(request.url());
        });
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => {
          if (/too many active webgl contexts/i.test(message.text())) warnings.push(message.text());
        });
        await page.goto(base + '/?layout-resize=1', { waitUntil: 'domcontentloaded' });
        await ready(page, width > 1000);
        if (width <= 1000) assert.equal(requests.length, 0, 'Hidden globe made a network request');
        if (width === 375) {
          await page.setViewportSize({ width: 900, height: 700 });
          await ready(page, false);
          await page.setViewportSize({ width: 375, height: 900 });
          await ready(page, false);
          assert.equal(requests.length, 0, 'Switching between mobile and compact desktop loaded globe resources');
        }
        if (width === 900) {
          const origin = await page.evaluate(() => performance.timeOrigin);
          for (let i = 0; i < (live ? 1 : 10); i++) {
            await page.setViewportSize({ width: i % 2 ? 1100 : 1001, height: 700 });
            await ready(page, true);
            await page.setViewportSize(i % 2 ? { width: 1100, height: 560 } : { width: 1000, height: 700 });
            await ready(page, false);
            const count = requests.length;
            await page.waitForTimeout(100);
            assert.equal(requests.length, count, 'Globe started a request after teardown');
          }
          assert.equal(await page.evaluate(() => performance.timeOrigin), origin, 'Globe cutoff reloaded the page');
        }
        if (width > 1000) {
          const logo = page.locator('[aria-label="Explore Citi experience"] img');
          await logo.scrollIntoViewIfNeeded();
          await page.waitForFunction(() => {
            const logo = document.querySelector('[aria-label="Explore Citi experience"] img');
            return logo?.currentSrc.endsWith('/assets/citi-experience-blue.jpg') && logo.naturalWidth > 0;
          });
        }
        assert.deepEqual(errors, []);
        assert.deepEqual(warnings, []);
        console.log('PASS at ' + width + 'px');
      } finally {
        await page.context().close();
      }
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
