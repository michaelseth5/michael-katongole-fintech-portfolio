import { chromium } from 'playwright';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { serve } from '../tests/navigation-smoke.cjs';

const [output, selection] = process.argv.slice(2);
if (!output) throw new Error('Pass an output directory');
await mkdir(output, { recursive: true });
const allWidths = [320, 375, 414, 600, 767, 768, 820, 900, 1000, 1024, 1280, 1440, 1920, 2560];
const widths = process.env.CSS_AUDIT_WIDTHS?.split(',').map(Number) || allWidths;
const articles = (await readdir('writings')).filter(name => name.endsWith('.html')).map(name => '/writings/' + name);
const routes = ['home', 'experience', 'projects', 'skills', 'networking', 'reading', 'hobbies', 'contact'];
const properties = ('display position top right bottom left inset width height min-width min-height max-width max-height margin padding flex grid grid-template-columns grid-template-rows order transform overflow opacity visibility z-index font-size line-height color background-color background-image').split(' ');
const globe = '#home :is(.mk-home-right,.mk-unified-globe,.globe-wrap,#financial-globe,.gf-hero-layout,.gf-shell,.gf-stage,.mk-globe-column,.mk-mobile-globe-image)';
const server = await serve(process.env.CSS_AUDIT_SITE);
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const results = [];
const cases = process.env.CSS_AUDIT_CASES?.split(',');
const frozen = process.env.CSS_AUDIT_FREEZE === '1';
try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const cdp = await page.context().newCDPSession(page);
    const sheets = new Map();
    cdp.on('CSS.styleSheetAdded', ({ header }) => sheets.set(header.styleSheetId, header));
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    await page.coverage.startCSSCoverage({ resetOnNavigation: false });
    const capture = async (name, trackGlobe = false) => {
      const root = page.locator('html');
      await root.evaluate(async () => {
        await document.fonts.ready;
        await Promise.race([new Promise(resolve => setTimeout(resolve, 1800)), Promise.allSettled([...document.images].filter(img => img.complete || img.getBoundingClientRect().bottom > 0 && img.getBoundingClientRect().top < innerHeight && img.getBoundingClientRect().width > 0).map(img => img.decode()))]);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      if (frozen) {
        await page.evaluate(() => {
          for (const animation of document.getAnimations()) {
            if (animation.effect.getTiming().iterations === Infinity) {
              animation.currentTime = 0;
              animation.pause();
            } else {
              animation.finish();
            }
          }
        });
      }
      const state = await page.evaluate(properties => [...document.querySelectorAll('*')].filter(element => !element.closest('canvas, svg')).map(element => {
        const {x, y, width, height} = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return [element.localName, element.id, x, y, width, height, ...properties.map(property => style.getPropertyValue(property))];
      }), properties);
      const mask = page.locator('canvas, video, .marquee, .tv-static, .tv-noise, .tv-time, iframe');
      await page.screenshot({ path: join(output, name + '.png'), animations: 'disabled', mask: [mask] });
      await writeFile(join(output, name + '.json.gz'), gzipSync(JSON.stringify(state)));
      if (trackGlobe) {
        const {root} = await cdp.send('DOM.getDocument');
        const {nodeIds} = await cdp.send('DOM.querySelectorAll', {nodeId: root.nodeId, selector: globe});
        const inventory = [];
        for (const nodeId of nodeIds) {
          const {outerHTML} = await cdp.send('DOM.getOuterHTML', {nodeId});
          const {matchedCSSRules, inlineStyle} = await cdp.send('CSS.getMatchedStylesForNode', {nodeId});
          inventory.push({element: outerHTML.split('>')[0] + '>', inlineStyle, rules: matchedCSSRules.map(({rule, matchingSelectors}, order) => ({
            file: sheets.get(rule.styleSheetId)?.sourceURL, line: (rule.style.range?.startLine ?? 0) + 1,
            order, origin: rule.origin, media: rule.media?.map(media => media.text), matchingSelectors,
            selectors: rule.selectorList.selectors.map(({text, specificity}) => ({text, specificity})),
            declarations: rule.style.cssProperties.filter(property => property.range).map(({name,value,important,disabled,parsedOk}) => ({name,value,important,disabled,parsedOk}))
          }))});
        }
        await writeFile(join(output, name + '-rules.json'), JSON.stringify(inventory, null, 2));
      }
      results.push(name);
    };
    try {
      const open = async (route, height = 900) => {
        await page.setViewportSize({width,height});
        const path = route.startsWith('/') ? route : '/?layout-resize=1#' + route;
        await page.goto(base + path, {waitUntil:'domcontentloaded'});
        if (!route.startsWith('/')) {
          const id = ({reading:'listening-reading', projects:'project-details'})[route] || route;
          await page.locator('#' + id).waitFor({state:'visible'});
          await page.waitForFunction(id => Boolean(document.getElementById(id)?.closest(
            '.tv-page.is-active, [data-mk-mobile-page][data-mk-active]')), id);
          if (process.env.CSS_AUDIT_SETTLED !== '0' && route === 'home' && width > 1000 && height > 560) {
            await page.locator('#financial-globe canvas').waitFor({state:'visible'});
          }
        }
      };
      if (selection === 'states') {
        await open('home');
        const role = page.locator('#home .hero-role-tabs button').nth(1);
        await role.click();
        await capture(width + '-role-tab', true);
        await page.locator('.mk-transcript-open').click();
        await capture(width + '-transcript', true);
        await page.locator('.mk-transcript-close').click();
        if (width <= 767) {
          await page.locator('.mk-mobile-menu-button').click();
          await capture(width + '-mobile-menu');
        }
        await open('networking');
        await page.locator('#networking .ug-next:visible').first().click();
        await capture(width + '-networking-slide-2');
        continue;
      }
      const currentRoutes = selection === 'home' ? ['home'] : [...routes,...articles];
      for (const route of currentRoutes) {
        for (const height of route === 'home' ? [560,700,900] : [900]) {
          const name = width + 'x' + height + '-' + route.replace(/^\/writings\//,'');
          if (cases && !cases.includes(name)) continue;
          await open(route,height);
          await capture(name, route === 'home');
        }
      }
    } finally {
      await writeFile(join(output, width + '-coverage.json.gz'), gzipSync(JSON.stringify(await page.coverage.stopCSSCoverage())));
      await page.context().close();
    }
    console.log(width + ' complete');
  }
} finally {
  await writeFile(join(output, 'captures.json'), JSON.stringify(results, null, 2));
  await browser.close();
  server.close();
}
