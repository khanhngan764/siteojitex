/* Visual QA for the "Khoảnh khắc Ojitex" carousel section. */
const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');
const path = require('path');

const URL = require('./test-url.js');
const OUT = path.resolve(__dirname, '..', 'preview');

async function open(browser, width, height, scale = 1) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  await page.goto(URL.replace(/\/$/, '') + '/gioi-thieu', { waitUntil: 'load' });
  await waitReady(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.addStyleTag({ content: '.floating, .toast { display: none !important; } .js [data-reveal] { opacity: 1 !important; transform: none !important; filter: none !important; transition: none !important; animation: none !important; }' });
  await page.evaluate(() => {
    const root = document.documentElement;
    root.style.scrollBehavior = 'auto';
    const el = document.querySelector('#khoanh-khac');
    const top = el.getBoundingClientRect().top + window.scrollY - 30;
    window.scrollTo(0, top);
  });
  await page.waitForTimeout(1700);
  await page.mouse.move(2, 2);
  return { ctx, page, errors };
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });

  for (const [name, w, h, scale] of [
    ['carousel-desktop', 1440, 1000, 1],
    ['carousel-tablet', 820, 1000, 1],
    ['carousel-mobile', 390, 900, 2],
    ['carousel-small', 320, 760, 2],
  ]) {
    const { ctx, page, errors } = await open(browser, w, h, scale);
    await page.locator('.tour').screenshot({ path: path.join(OUT, name + '.png') });
    const info = await page.evaluate(() => {
      const s = document.querySelector('#ojitexCarousel');
      const frame = document.querySelector('#tourFrame').getBoundingClientRect();
      const cap = document.querySelector('.tour-slide.is-active .tour-slide__caption').getBoundingClientRect();
      const nav = document.querySelector('.tour__nav').getBoundingClientRect();
      const dock = document.querySelector('#tourDock');
      return {
        status: document.getElementById('tourStatusText').textContent,
        pausedClass: s.classList.contains('is-paused'),
        frame: [Math.round(frame.width), Math.round(frame.height)],
        caption: [Math.round(cap.width), Math.round(cap.height)],
        nav: [Math.round(nav.left), Math.round(nav.top), Math.round(nav.right), Math.round(nav.bottom)],
        frameBox: [Math.round(frame.left), Math.round(frame.top), Math.round(frame.right), Math.round(frame.bottom)],
        dock: [dock.clientWidth, dock.scrollWidth],
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    console.log(name, JSON.stringify(info), 'errors=', errors);
    await ctx.close();
  }

  await browser.close();
})();
