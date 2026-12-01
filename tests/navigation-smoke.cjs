const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const output = process.env.NAV_SCREENSHOTS;
const routes = [
  ['Home', 'home'], ['Projects', 'project-details'], ['Experience', 'experience'],
  ['Skills', 'skills'], ['Networking', 'networking'], ['Literature', 'listening-reading'],
  ['Hobbies', 'hobbies'], ['Contact', 'contact']
];
const mime = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.geojson': 'application/geo+json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2'
};

async function serve(directory = root) {
  const site = path.resolve(directory);
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ quotes: {}, flows: [], value: 0, source: 'Navigation test fixture' }));
        return;
      }
      const file = path.resolve(site, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
      if (!file.startsWith(site + path.sep)) {
        res.writeHead(403).end();
        return;
      }
      const body = await fs.readFile(file);
      res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return server;
}

async function checkRoute(page, id) {
  await page.waitForFunction(id => {
    const section = document.getElementById(id);
    if (!section?.closest('.tv-page.is-active, [data-mk-mobile-page][data-mk-active]')) return false;
    const heading = section.querySelector('h1,h2');
    const headingBox = heading?.getBoundingClientRect();
    if (!headingBox?.height || headingBox.top >= innerHeight || headingBox.bottom <= 0) return false;
    for (let element = heading; element; element = element.parentElement) {
      const style = getComputedStyle(element);
      if (Number(style.opacity) < .95 || style.visibility !== 'visible') return false;
    }
    const noise = document.querySelector('.tv-static');
    return !noise || Number(noise.style.opacity) === 0;
  }, id, { timeout: 8000 });
  assert.ok(await page.evaluate(() => {
    const root = document.scrollingElement;
    return root.scrollWidth <= root.clientWidth + 1;
  }), 'Document overflows horizontally on ' + id);
}

// Document overflow alone misses collapsed implicit tracks inside the TV's clipped stage.
async function checkHomeCards(page) {
  const issues = await page.locator('#portfolio-intro-grid .mk-bento-layout').evaluate(grid => {
    const bounds = grid.getBoundingClientRect();
    const tiles = [...grid.children].filter(tile => getComputedStyle(tile).display !== 'none');
    const strips = tiles.filter(tile => tile.matches('.mk-bento-experience-strip, .mk-bento-writing-strip, .mk-nyc-map-card'));
    const failures = [];
    for (const tile of tiles) {
      const box = tile.getBoundingClientRect();
      if (box.width < 160 || box.left < bounds.left - 2 || box.right > bounds.right + 2) {
        failures.push(tile.className + ' is outside its content column');
      }
    }
    for (const strip of strips) {
      if (strip.getBoundingClientRect().width < bounds.width - 2) {
        failures.push(strip.className + ' is narrower than the Home grid');
      }
      for (const card of strip.querySelectorAll('.mk-exp-strip-item')) {
        if (card.scrollWidth > card.clientWidth + 2) failures.push('Clipped card: ' + card.textContent.trim());
      }
    }
    if (strips.length !== 3) failures.push('Expected the three full-width Home sections');
    return failures;
  });
  assert.deepEqual(issues, [], 'Home card reflow');
}

async function navigate(page, name, id) {
  if (await page.locator('html').evaluate(el => el.classList.contains('mobile-classic'))) {
    await page.locator('.mk-mobile-menu-button').click();
    await page.locator('.mk-mobile-menu').getByRole('link', { name, exact: true }).click();
  } else {
    await page.locator('#apple-navlinks').getByRole('link', { name, exact: true }).click();
  }
  await checkRoute(page, id);
  if (id === 'home') await checkHomeCards(page);
  const scrollTop = await page.evaluate(() => (document.querySelector('.tv-page.is-active') || document.scrollingElement).scrollTop);
  assert.ok(scrollTop <= 1, 'Route opened at scroll offset ' + scrollTop + ' on ' + id);
}

async function runCase(browser, base, viewport, targets) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  const warnings = [];
  const resourceFailures = [];
  const origin = new URL(base).origin;
  const label = viewport.width + 'x' + viewport.height;
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    const { url } = message.location();
    if (message.type() === 'warning') warnings.push(message.text());
    if (message.type() !== 'error') return;
    if (message.text().startsWith('Failed to load resource') && (!url || !url.startsWith(origin))) {
      resourceFailures.push(message.text());
    } else {
      errors.push(message.text());
    }
  });

  await page.addInitScript(() => {
    window.navigationMetrics = { shift: 0, rawShift: 0, longTasks: 0 };
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        window.navigationMetrics.rawShift += entry.value;
        if (!entry.hadRecentInput) window.navigationMetrics.shift += entry.value;
      }
    }).observe({ type: 'layout-shift' });
    new PerformanceObserver(list => {
      window.navigationMetrics.longTasks += list.getEntries().length;
    }).observe({ type: 'longtask' });
  });

  try {
    // Invalid percent encoding used to prevent the initial route from mounting.
    await page.goto(base + '/#%E0%A4%A', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.locator('#mtv-choice[open] [data-mtv-choice="instant"], #mtv-mobile-choice [data-choice="instant"]')
      .click({ timeout: 20000 });
    await checkRoute(page, 'home');
    await page.locator('#mtv-choice[open], #mtv-mobile-choice').waitFor({ state: 'hidden', timeout: 15000 });
    await page.evaluate(() => { navigationMetrics.shift = navigationMetrics.rawShift = navigationMetrics.longTasks = 0; });

    const cdp = await page.context().newCDPSession(page);
    const counters = async () => {
      await cdp.send('HeapProfiler.collectGarbage');
      const platform = await cdp.send('Memory.getDOMCounters');
      const pageNodes = await page.evaluate(() => document.getElementsByTagName('*').length);
      return { ...platform, pageNodes };
    };
    for (const [name, id] of routes.slice(1).concat([routes[0]])) {
      await navigate(page, name, id);
      if (output) await page.screenshot({ path: path.join(output, label + '-' + id + '.png') });
      await page.evaluate(() => (document.querySelector('.tv-page.is-active') || document.scrollingElement)
        .scrollTo({ top: 300, behavior: 'instant' }));
    }
    await navigate(page, 'Hobbies', 'hobbies');
    const warm = await counters();

    for (const [name, id] of [routes[4], routes[1], routes[7], routes[2], routes[6]]) {
      await navigate(page, name, id);
    }
    await page.goBack();
    await checkRoute(page, 'experience');
    await page.goBack();
    await checkRoute(page, 'contact');
    await page.goForward();
    await checkRoute(page, 'experience');
    await page.goForward();
    await checkRoute(page, 'hobbies');
    const end = await counters();
    assert.ok(end.pageNodes <= warm.pageNodes + 8,
      'Page DOM nodes grew from ' + warm.pageNodes + ' to ' + end.pageNodes);
    assert.ok(end.jsEventListeners <= warm.jsEventListeners + 12,
      'Listeners grew from ' + warm.jsEventListeners + ' to ' + end.jsEventListeners);

    const metrics = await page.evaluate(() => navigationMetrics);
    assert.ok(metrics.shift <= .1, 'Unexpected navigation layout shift ' + metrics.shift);

    if (targets.length) {
      await navigate(page, 'Experience', 'experience');
      for (const width of targets) {
        await page.setViewportSize({ width, height: viewport.height });
        await page.waitForFunction(width => innerWidth === width &&
          document.documentElement.classList.contains('mobile-classic') === (width <= 767), width);
        await checkRoute(page, 'experience');
        await navigate(page, 'Home', 'home');
        await navigate(page, 'Experience', 'experience');
      }
    }

    // A new tab opening an article has no Writings history entry to restore.
    await page.goto(base + '/writings/meeting-jamie-dimon.html', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: /Back to My Writings/ }).click();
    await checkRoute(page, 'listening-reading');
    await page.locator('html.mk-return-pending, html.mk-return-fading').waitFor({ state: 'detached' });
    assert.equal(await page.locator('#mk-lit-tab-writing').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('html.sony-booting').count(), 0);

    assert.deepEqual(errors, [], label + ' browser errors');
    console.log(JSON.stringify({ viewport: label, ...metrics, warm, end, warnings, resourceFailures, resize: targets }));
  } finally {
    await page.context().close();
  }
}

async function main() {
  const server = process.env.NAV_BASE_URL ? null : await serve();
  const base = process.env.NAV_BASE_URL || 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
    if (output) await fs.mkdir(output, { recursive: true });
    const sizes = process.env.NAV_SIZES || '1440x900,768x1024,375x812';
    for (const size of sizes.split(',')) {
      const [width, height] = size.split('x').map(Number);
      const targets = process.env.NAV_RESIZE === '1'
        ? (width > 767 ? [1920, 1440, 1120, 1024, 982, 820, 768, 767, 751, 375, 320] : [320, 375, 751, 767, 768, 820, 982, 1024, 1120, 1440, 1920])
        : [];
      await runCase(browser, base, { width, height }, targets);
    }
  } finally {
    await browser?.close();
    server?.close();
  }
}

module.exports = { serve };

if (require.main === module) main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
