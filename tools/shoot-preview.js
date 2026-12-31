const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');
const path = require('path');

const URL = require('./test-url.js');
const OUT = path.resolve(__dirname, '..', 'preview');

async function prepare(page) {
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  await page.goto(URL, { waitUntil: 'load' });
  await waitReady(page);
  await page.evaluate(() => document.fonts.ready);
  // Let the hero reveal and the statistics odometer settle on their final values
  // (160ms start delay + 1.9s roll + 3 x 95ms stagger).
  await page.waitForTimeout(2850);
  return errors;
}

async function revealEverything(page) {
  await page.evaluate(async () => {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const step = Math.max(280, window.innerHeight * 0.6);
    for (let y = 0; y < root.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 140));
    }
    window.scrollTo(0, root.scrollHeight);
    for (let i = 0; i < 60; i++) {
      if ([...document.images].every(img => img.complete && img.naturalWidth > 0)) break;
      await new Promise(r => setTimeout(r, 100));
    }
    await new Promise(r => setTimeout(r, 1700));
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
    await new Promise(r => setTimeout(r, 400));
  });
}

async function cleanFullPageStyles(page) {
  await page.addStyleTag({
    content: `
      html { scroll-behavior: auto !important; }
      .topbar, .site-header { position: static !important; }
      .site-header { background: #f8f4ec !important; box-shadow: none !important; }
      .floating, .skip-link, .toast, .mobile-menu, .modal { display: none !important; }
      .js [data-reveal] { opacity: 1 !important; transform: none !important; filter: none !important; transition: none !important; animation: none !important; }
      .hero__product, .hero__stamp-text, .map-dot, .float-btn__pulse, .map-card__live i { animation: none !important; }
    `
  });
  await page.waitForTimeout(250);
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });

  // ---------- Desktop hero + full page ----------
  const dctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
  const dp = await dctx.newPage();
  const derr = await prepare(dp);
  await dp.screenshot({ path: path.join(OUT, 'ojitex-desktop.png') });
  await revealEverything(dp);
  await cleanFullPageStyles(dp);
  const dims = await dp.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  await dp.screenshot({ path: path.join(OUT, 'ojitex-fullpage.png'), fullPage: true });
  console.log('desktop', dims, 'errors', JSON.stringify(derr));
  await dctx.close();

  // ---------- Mobile hero (retina) ----------
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mp = await mctx.newPage();
  const merr = await prepare(mp);
  await mp.screenshot({ path: path.join(OUT, 'ojitex-mobile.png') });
  await mctx.close();

  // Mobile full page at 1x: very tall retina full-page captures exceed Chrome's
  // 16384px texture limit and repeat instead of rendering the whole document.
  const mfctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const mfp = await mfctx.newPage();
  await prepare(mfp);
  await revealEverything(mfp);
  await cleanFullPageStyles(mfp);
  const mdims = await mfp.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  await mfp.screenshot({ path: path.join(OUT, 'ojitex-mobile-fullpage.png'), fullPage: true });
  console.log('mobile', mdims, 'errors', JSON.stringify(merr));
  await mfctx.close();

  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
