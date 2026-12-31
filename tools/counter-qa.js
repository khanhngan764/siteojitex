/* Visual QA captures for the statistics odometer (desktop + mobile, mid-roll and final). */
const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');
const path = require('path');
const URL = require('./test-url.js');
const OUT = path.resolve(__dirname, '..', 'preview');

async function clipOf(page, pad) {
  return page.evaluate((p) => {
    const r = document.querySelector('.stats').getBoundingClientRect();
    return { x: Math.max(0, r.x - p), y: Math.max(0, r.y - p), width: Math.min(window.innerWidth, r.width + p * 2), height: r.height + p * 2 };
  }, pad);
}

async function run(browser, label, ctxOpts, opts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  // Bring the stats card fully into view as soon as the DOM is ready so the roll is seen end-to-end.
  await page.addInitScript((topGap) => {
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.querySelector('.stats');
      if (!s) return;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - topGap);
    });
  }, opts.topGap);
  await page.goto(URL, { waitUntil: 'load' });
  await waitReady(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.querySelectorAll('.odo__wheel')].some((w) => w.style.filter && w.style.filter !== 'none'), null, { timeout: 5000 });
  const t0 = Date.now();
  const shots = opts.shots;
  for (const s of shots) {
    const wait = s.at - (Date.now() - t0);
    if (wait > 0) await page.waitForTimeout(wait);
    const clip = await clipOf(page, 8);
    await page.screenshot({ path: path.join(OUT, s.file), clip });
  }
  // final settled frame
  await page.waitForFunction(() => [...document.querySelectorAll('[data-count]')].every((e) => !e.classList.contains('is-odometer')), null, { timeout: 6000 });
  await page.waitForTimeout(250);
  const clip = await clipOf(page, 8);
  await page.screenshot({ path: path.join(OUT, opts.final), clip });
  await ctx.close();
  console.log(label, 'errors=' + JSON.stringify(errors));
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  await run(browser, 'desktop', { viewport: { width: 1440, height: 960 }, deviceScaleFactor: 2 }, {
    topGap: 150,
    shots: [
      { at: 520, file: 'counter-desktop-roll-1.png' },
      { at: 1000, file: 'counter-desktop-roll-2.png' },
      { at: 1650, file: 'counter-desktop-roll-3.png' }
    ],
    final: 'counter-desktop-final.png'
  });
  await run(browser, 'mobile', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, {
    topGap: 120,
    shots: [
      { at: 620, file: 'counter-mobile-roll-1.png' },
      { at: 1350, file: 'counter-mobile-roll-2.png' }
    ],
    final: 'counter-mobile-final.png'
  });
  console.log('COUNTER_QA_DONE');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
