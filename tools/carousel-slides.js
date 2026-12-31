/* Capture every carousel slide (desktop + mobile) for visual crop review. */
const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');
const path = require('path');
const fs = require('fs');

const URL = require('./test-url.js');
const OUT = path.resolve(__dirname, '..', 'preview', 'slides');

async function run(browser, name, width, height, scale) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL.replace(/\/$/, '') + '/gioi-thieu', { waitUntil: 'load' });
  await waitReady(page);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '.floating, .toast, .site-header, .topbar { display: none !important; } .js [data-reveal]{opacity:1!important;transform:none!important;filter:none!important;transition:none!important;animation:none!important;}' });
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('#tourFrame');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 40);
  });
  await page.waitForTimeout(900);
  // Pause autoplay from the UI so slides stay put while capturing.
  await page.evaluate(() => { const b = document.querySelector('#tourToggle'); if (!b.closest('.tour__carousel').classList.contains('is-paused')) b.click(); });
  await page.mouse.move(1, 1);
  for (let i = 0; i < 6; i++) {
    await page.evaluate((n) => document.querySelectorAll('.tour-thumb')[n].click(), i);
    await page.waitForTimeout(1250);
    await page.locator('#tourFrame').screenshot({ path: path.join(OUT, `${name}-${i + 1}.png`) });
  }
  await page.evaluate(() => { const b = document.querySelector('#tourToggle'); if (b.closest('.tour__carousel').classList.contains('is-paused')) b.click(); });
  await page.locator('.tour__shell').screenshot({ path: path.join(OUT, `${name}-shell.png`) });
  console.log(name, 'errors=', errors);
  await ctx.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  await run(browser, 'desktop', 1440, 1000, 1);
  await run(browser, 'mobile', 390, 900, 2);
  await browser.close();
})();
