const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');
const path = require('path');
const URL = require('./test-url.js');
const OUT = path.resolve(__dirname, '..', 'preview');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  const browser = await chromium.launch({ executablePath: chrome });
  const logs = [];

  // ---------- Desktop states ----------
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') logs.push('desktop console: ' + m.text()); });
  p.on('pageerror', e => logs.push('desktop pageerror: ' + e.message));
  await p.goto(URL, { waitUntil: 'load' });
  await waitReady(p);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1100);

  // product modal
  await p.locator('.product-card[data-open-product="rsc"]').scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  await p.locator('.product-card[data-open-product="rsc"]').click();
  await p.waitForTimeout(1350);
  await p.screenshot({ path: path.join(OUT, 'qa-product-modal.png') });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(350);

  // about modal
  await p.locator('.btn-play').scrollIntoViewIfNeeded();
  await p.locator('.btn-play').click();
  await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(OUT, 'qa-about-modal.png') });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(350);

  // news modal
  await p.locator('[data-open-news="anniversary"]').first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.locator('[data-open-news="anniversary"]').first().click();
  await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(OUT, 'qa-news-modal.png') });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(350);

  // contact error state — the full form lives on /lien-he (home shows only the CTA band)
  await p.goto(new URL('/lien-he', URL).href, { waitUntil: 'load' });
  await waitReady(p);
  await p.waitForTimeout(900);
  await p.locator('#lien-he').scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  await p.locator('#contactForm button[type="submit"]').click();
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(OUT, 'qa-contact-error.png') });

  // contact success state
  await p.fill('#cfName', 'Nguyễn Văn An');
  await p.fill('#cfCompany', 'Công ty TNHH Thực phẩm An Phát');
  await p.fill('#cfEmail', 'an@congty.vn');
  await p.fill('#cfPhone', '0912 345 678');
  await p.selectOption('#cfNeed', 'Báo giá sản phẩm');
  await p.fill('#cfMessage', 'Tôi cần báo giá 5.000 thùng carton RSC in 2 màu, giao tại Đồng Nai trong tháng tới.');
  await p.locator('#contactForm button[type="submit"]').click();
  await p.waitForTimeout(1400);
  await p.screenshot({ path: path.join(OUT, 'qa-contact-success.png') });
  await ctx.close();

  // ---------- Mobile states ----------
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mp = await mctx.newPage();
  mp.on('console', m => { if (m.type() === 'error') logs.push('mobile console: ' + m.text()); });
  mp.on('pageerror', e => logs.push('mobile pageerror: ' + e.message));
  await mp.goto(URL, { waitUntil: 'load' });
  await waitReady(mp);
  await mp.evaluate(() => document.fonts.ready);
  await mp.waitForTimeout(1500);
  await mp.locator('#menuToggle').tap();
  await mp.waitForTimeout(650);
  await mp.screenshot({ path: path.join(OUT, 'qa-mobile-menu.png') });
  await mp.keyboard.press('Escape');
  await mp.waitForTimeout(350);

  // mobile product modal (open, view) — full catalogue on /san-pham
  await mp.goto(new URL('/san-pham', URL).href, { waitUntil: 'load' });
  await waitReady(mp);
  await mp.evaluate(() => document.fonts.ready);
  await mp.waitForTimeout(700);
  await mp.locator('.product-card[data-open-product="heavy"]').scrollIntoViewIfNeeded();
  await mp.waitForTimeout(450);
  await mp.locator('.product-card[data-open-product="heavy"]').tap();
  await mp.waitForTimeout(1350);
  await mp.screenshot({ path: path.join(OUT, 'qa-mobile-product-modal.png') });
  await mp.keyboard.press('Escape');
  await mp.waitForTimeout(350);

  // mobile news modal (back on the home page)
  await mp.goto(URL, { waitUntil: 'load' });
  await waitReady(mp);
  await mp.waitForTimeout(700);
  await mp.locator('[data-open-news="trip"]').first().scrollIntoViewIfNeeded();
  await mp.waitForTimeout(450);
  await mp.locator('[data-open-news="trip"]').first().tap();
  await mp.waitForTimeout(900);
  await mp.screenshot({ path: path.join(OUT, 'qa-mobile-news-modal.png') });
  await mp.keyboard.press('Escape');
  await mctx.close();

  // ---------- Tablet / small layout spot checks ----------
  for (const [w, h, name] of [[1024, 900, 'qa-tablet-1024.png'], [820, 1000, 'qa-tablet-820.png'], [600, 900, 'qa-small-600.png']]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const pg = await c.newPage();
    await pg.goto(URL, { waitUntil: 'load' });
    await waitReady(pg);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(1100);
    await pg.evaluate(() => { document.querySelector('#san-pham').scrollIntoView({ behavior: 'instant', block: 'start' }); });
    await pg.waitForTimeout(1350);
    await pg.screenshot({ path: path.join(OUT, name) });
    await c.close();
  }

  console.log('QA_DONE logs=' + JSON.stringify(logs));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
