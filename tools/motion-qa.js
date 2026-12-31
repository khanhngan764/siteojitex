/* Visual QA captures for the new motion states (desktop 1440x960). */
const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');
const path = require('path');
const URL = require('./test-url.js');
const OUT = path.resolve(__dirname, '..', 'preview');

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL, { waitUntil: 'load' });
  await waitReady(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1400);

  // Menu navigation: arrival focus-in frames
  await page.locator('.hero__actions a[href="#san-pham"]').click();
  await page.waitForFunction(() => document.querySelectorAll('#san-pham .is-focusing').length > 0, null, { timeout: 4000 });
  await page.waitForTimeout(110);
  await page.screenshot({ path: path.join(OUT, 'motion-nav-arrival.png') });
  await page.waitForTimeout(380);
  await page.screenshot({ path: path.join(OUT, 'motion-nav-mid.png') });
  await page.waitForTimeout(1400);
  await page.screenshot({ path: path.join(OUT, 'motion-nav-settled.png') });

  // Product detail modal: opening frames
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    document.querySelector('.product-card[data-open-product="rsc"]').scrollIntoView({ block: 'center' });
    document.documentElement.style.scrollBehavior = '';
  });
  await page.waitForTimeout(450);
  await page.locator('.product-card[data-open-product="rsc"]').click();
  await page.waitForTimeout(170);
  await page.screenshot({ path: path.join(OUT, 'motion-modal-early.png') });
  await page.waitForTimeout(230);
  await page.screenshot({ path: path.join(OUT, 'motion-modal-mid.png') });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, 'motion-modal-settled.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(450);

  // Back-to-top flight + hero refocus
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    document.querySelector('#tin-tuc').scrollIntoView({ block: 'start' });
    document.documentElement.style.scrollBehavior = '';
  });
  await page.waitForTimeout(1100);
  await page.locator('#backToTop').click();
  await page.waitForTimeout(430);
  await page.screenshot({ path: path.join(OUT, 'motion-top-flight.png') });
  await page.waitForFunction(() => window.scrollY === 0, null, { timeout: 4000 });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, 'motion-top-landed.png') });
  // Let the hero focus-in AND the replayed statistics odometer settle.
  await page.waitForTimeout(2750);
  await page.screenshot({ path: path.join(OUT, 'motion-top-settled.png') });

  console.log('MOTION_QA_DONE errors=' + JSON.stringify(errors));
  await browser.close();
})();
