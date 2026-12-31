/* Motion QA: product-modal choreography, menu "rack focus" scroll, back-to-top flight. */
const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');

const URL = require('./test-url.js');
let pass = 0;
let fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra === undefined ? '' : (typeof extra === 'string' ? extra : JSON.stringify(extra))); process.exitCode = 1; }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function watch(page, errors) {
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
}

async function installSectionSampler(page, sectionId) {
  await page.evaluate((id) => {
    const S = window.__secSamples = { list: [], rec: false };
    const tick = () => {
      const sec = document.getElementById(id);
      const els = [...sec.querySelectorAll('.is-focusing')];
      const first = els[0];
      let blur = null;
      let op = null;
      if (first) {
        const c = getComputedStyle(first);
        const m = c.filter.match(/blur\(([\d.]+)px\)/);
        blur = m ? +m[1] : 0;
        op = +(+c.opacity).toFixed(3);
      }
      S.list.push({
        t: Math.round(performance.now()),
        y: Math.round(window.scrollY),
        n: els.length,
        blur,
        op,
        firstCls: first ? first.className : '',
        smooth: document.documentElement.classList.contains('is-smooth-scrolling'),
        rev: sec.querySelectorAll('[data-reveal].is-revealed').length,
        revTotal: sec.querySelectorAll('[data-reveal]').length
      });
      if (S.rec) window.requestAnimationFrame(tick);
    };
    S.start = () => { S.list = []; S.rec = true; window.requestAnimationFrame(tick); };
    S.stop = () => { S.rec = false; };
    S.read = () => S.list;
  }, sectionId);
}

async function installModalSampler(page) {
  await page.evaluate(() => {
    const M = window.__modalSamples = { list: [], rec: false };
    const tick = () => {
      const modal = document.querySelector('#productModal');
      const d = modal.querySelector('.modal__dialog');
      const media = modal.querySelector('.pm__media');
      const img = modal.querySelector('.pm__media img');
      const first = modal.querySelector('.pm__content > *');
      const cs = getComputedStyle(d);
      const ms = getComputedStyle(media);
      const fs = getComputedStyle(first);
      const mm = ms.filter.match(/blur\(([\d.]+)px\)/);
      M.list.push({
        t: Math.round(performance.now()),
        open: modal.classList.contains('is-open'),
        hidden: modal.getAttribute('aria-hidden'),
        vis: getComputedStyle(modal).visibility,
        mop: +(+getComputedStyle(modal).opacity).toFixed(3),
        op: +(+cs.opacity).toFixed(3),
        filter: cs.filter,
        transform: cs.transform,
        mediaAnim: ms.animationName,
        mediaBlur: mm ? +mm[1] : 0,
        imgAnim: getComputedStyle(img).animationName,
        firstAnim: fs.animationName,
        firstOp: +(+fs.opacity).toFixed(3),
        firstFilter: fs.filter
      });
      if (M.rec) window.requestAnimationFrame(tick);
    };
    M.start = () => { M.list = []; M.rec = true; window.requestAnimationFrame(tick); };
    M.stop = () => { M.rec = false; };
    M.read = () => M.list;
  });
}

async function installTopSampler(page) {
  await page.evaluate(() => {
    const T = window.__topSamples = { list: [], rec: false };
    const tick = () => {
      const b = document.querySelector('#backToTop');
      const ring = getComputedStyle(b, '::before');
      const icon = getComputedStyle(b.querySelector('.icon'));
      T.list.push({
        t: Math.round(performance.now()),
        y: Math.round(window.scrollY),
        ret: b.classList.contains('is-returning'),
        visible: b.classList.contains('is-visible'),
        prog: b.style.getPropertyValue('--top-progress'),
        ringOp: ring.opacity,
        ringBg: ring.backgroundImage,
        iconAnim: icon.animationName,
        smooth: document.documentElement.classList.contains('is-smooth-scrolling'),
        focusing: document.querySelectorAll('#trang-chu .is-focusing').length
      });
      if (T.rec) window.requestAnimationFrame(tick);
    };
    T.start = () => { T.list = []; T.rec = true; window.requestAnimationFrame(tick); };
    T.stop = () => { T.rec = false; };
    T.read = () => T.list;
  });
}

function blurRadius(filter) {
  const m = String(filter).match(/blur\(([\d.]+)px\)/);
  return m ? +m[1] : 0;
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });

  /* ======================= DESKTOP ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1400);

    /* ---------- 1. In-page CTA click -> eased scroll + focus-in (the header
       "Sản phẩm" menu now opens the standalone /san-pham catalogue) ---------- */
    await installSectionSampler(page, 'san-pham');
    await page.evaluate(() => window.__secSamples.start());
    await page.locator('.hero__actions a[href="#san-pham"]').click();
    await page.waitForTimeout(160);
    let early = await page.evaluate(() => ({
      y: Math.round(window.scrollY),
      smooth: document.documentElement.classList.contains('is-smooth-scrolling'),
      inlineBehavior: document.documentElement.style.scrollBehavior,
      hash: location.hash
    }));
    ok('home CTA click: tween starts with inline auto behavior + flag + updated hash', early.smooth && early.inlineBehavior === 'auto' && early.hash === '#san-pham' && early.y < 400, early);
    await page.waitForFunction(() => document.querySelectorAll('#san-pham .is-focusing').length > 0, null, { timeout: 4000 });
    await page.waitForTimeout(1750);
    await page.evaluate(() => window.__secSamples.stop());
    const navSamples = await page.evaluate(() => window.__secSamples.read());
    const ys = navSamples.map((s) => s.y);
    const distinctUp = [...new Set(ys)].length;
    const smoothFrames = navSamples.filter((s) => s.smooth).length;
    const focusFrames = navSamples.filter((s) => s.n > 0);
    const firstFocus = focusFrames[0];
    const lastFocus = focusFrames[focusFrames.length - 1];
    const landing = ys[ys.length - 1];
    ok('menu scroll: many eased intermediate frames (no jump)', distinctUp > 25 && smoothFrames > 25 && ys.every((v, i) => i === 0 || v >= ys[i - 1]), { distinctUp, smoothFrames, first: ys[0], landing });
    ok('menu scroll: slow start (ease-in) on first frames', ys[4] - ys[0] < (landing - ys[0]) * 0.12, { y0: ys[0], y4: ys[4], landing });
    ok('menu scroll: lands on section with header clearance', await page.evaluate(() => {
      const top = document.querySelector('#san-pham').getBoundingClientRect().top;
      const head = document.querySelector('#siteHeader').getBoundingClientRect().bottom;
      return top >= head + 4 && top <= head + 30;
    }));
    ok('menu scroll: scrollspy + inline behavior restored after landing', await page.evaluate(() => {
      const active = [...document.querySelectorAll('.nav-link.is-active')].map((a) => a.dataset.nav);
      return active.join(',') === 'san-pham' && !document.documentElement.classList.contains('is-smooth-scrolling') && document.documentElement.style.scrollBehavior === '';
    }));
    ok('focus-in: 4 staggered blocks animate with focusIn (home preview has no pill row)', focusFrames.length > 20 && Math.max(...focusFrames.map((s) => s.n)) === 4 && firstFocus.firstCls.indexOf('section-head') === 0, { focusFrames: focusFrames.length, peak: Math.max(...focusFrames.map((s) => s.n)), firstCls: firstFocus && firstFocus.firstCls });
    ok('focus-in: arrives blurred + dim', firstFocus && firstFocus.blur > 5 && firstFocus.op < 0.6, firstFocus);
    const midBlur = focusFrames.filter((s) => s.blur > 1 && s.blur < 11.5).length;
    ok('focus-in: blur resolves gradually (intermediate blurred frames)', midBlur >= 8 && lastFocus.blur < 1 && lastFocus.op > 0.95, { midBlur, lastBlur: lastFocus && lastFocus.blur, lastOp: lastFocus && lastFocus.op });
    ok('focus-in: classes removed + all section reveals done', await page.evaluate(() => {
      const sec = document.querySelector('#san-pham');
      const all = [...sec.querySelectorAll('[data-reveal]')];
      const head = sec.querySelector('.section-head');
      const grid = sec.querySelector('#productGrid');
      return document.querySelectorAll('.is-focusing').length === 0 && all.length > 0 && all.every((el) => el.classList.contains('is-revealed') && getComputedStyle(el).filter === 'none' && getComputedStyle(el).opacity === '1') && getComputedStyle(head).filter === 'none' && getComputedStyle(grid).filter === 'none';
    }));
    const stagger = await page.evaluate(() => [...document.querySelectorAll('#san-pham .section-head, #san-pham .products__intro, #san-pham #productGrid, #san-pham .products__foot')].map((el) => el.style.getPropertyValue('--focus-delay')));
    ok('focus-in: stagger delays 0/65/130/195ms', stagger.join('|') === '0ms|65ms|130ms|195ms', stagger);

    /* ---------- 2. Second menu jump (down again) replays cleanly ---------- */
    await installSectionSampler(page, 'thanh-vien');
    await page.evaluate(() => window.__secSamples.start());
    await page.locator('.nav-link[href="#thanh-vien"]').click();
    await page.waitForFunction(() => document.querySelectorAll('#thanh-vien .is-focusing').length > 0, null, { timeout: 4000 });
    await page.waitForTimeout(1750);
    await page.evaluate(() => window.__secSamples.stop());
    const memSamples = await page.evaluate(() => window.__secSamples.read());
    const memFocus = memSamples.filter((s) => s.n > 0);
    ok('second menu jump: focus-in replays on members section', memFocus.length > 15 && memFocus[0].blur > 4 && memFocus[0].op < 0.7 && Math.max(...memFocus.map((s) => s.n)) >= 5, { frames: memFocus.length, first: memFocus[0] });
    ok('second menu jump: lands + reveals member teaser map', await page.evaluate(() => {
      const top = document.querySelector('#thanh-vien').getBoundingClientRect().top;
      const map = document.querySelector('#thanh-vien .map-card');
      return top > 50 && top < 120 && document.querySelectorAll('#thanh-vien .is-focusing').length === 0 && document.querySelectorAll('#thanh-vien [data-reveal].is-revealed').length === document.querySelectorAll('#thanh-vien [data-reveal]').length && getComputedStyle(map).filter === 'none';
    }));

    /* ---------- 3. Manual wheel interrupts the tween ---------- */
    await installSectionSampler(page, 'lien-he');
    await page.evaluate(() => window.__secSamples.start());
    await page.locator('.nav-link[href="#lien-he"]').click();
    await page.waitForTimeout(180);
    await page.mouse.move(700, 500);
    await page.mouse.wheel(0, 240);
    await page.waitForTimeout(250);
    const afterWheel = await page.evaluate(() => ({
      smooth: document.documentElement.classList.contains('is-smooth-scrolling'),
      behavior: document.documentElement.style.scrollBehavior,
      focusing: document.querySelectorAll('#lien-he .is-focusing').length,
      y: Math.round(window.scrollY)
    }));
    await page.waitForTimeout(1100);
    await page.evaluate(() => window.__secSamples.stop());
    const cancelSamples = await page.evaluate(() => window.__secSamples.read());
    const afterCancelStable = await page.evaluate(() => ({ y: Math.round(window.scrollY), focusing: document.querySelectorAll('#lien-he .is-focusing').length }));
    const wheelIndex = cancelSamples.findIndex((s) => !s.smooth);
    ok('interrupt: wheel cancels tween, restores behavior, no focus replay', !afterWheel.smooth && afterWheel.behavior === '' && afterWheel.focusing === 0 && afterCancelStable.focusing === 0 && Math.abs(afterCancelStable.y - afterWheel.y) < 40, { afterWheel, afterCancelStable, wheelIndex });

    /* ---------- 4. Product detail modal choreography ---------- */
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.querySelector('.product-card[data-open-product="rsc"]').scrollIntoView({ block: 'center' });
      document.documentElement.style.scrollBehavior = '';
    });
    await page.waitForTimeout(450);
    await installModalSampler(page);
    await page.evaluate(() => window.__modalSamples.start());
    await page.locator('.product-card[data-open-product="rsc"]').click();
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.__modalSamples.stop());
    const openSamples = (await page.evaluate(() => window.__modalSamples.read())).filter((s) => s.open);
    const firstOpen = openSamples[0];
    const lastOpen = openSamples[openSamples.length - 1];
    ok('product modal: dialog starts blurred, scaled, transparent', firstOpen && firstOpen.op < 0.6 && blurRadius(firstOpen.filter) > 1 && firstOpen.transform !== 'none', firstOpen);
    ok('product modal: dialog opacity/blur tween has many intermediate frames', openSamples.length > 30 && openSamples.filter((s) => s.op > 0.05 && s.op < 0.95).length >= 5 && openSamples.filter((s) => blurRadius(s.filter) > 0.2 && blurRadius(s.filter) < 9.8).length >= 5, { frames: openSamples.length });
    ok('product modal: settles sharp + untransformed', lastOpen && lastOpen.op === 1 && lastOpen.filter === 'none' && lastOpen.transform === 'none', lastOpen);
    ok('product modal: photo + copy are staged with their animations', firstOpen && firstOpen.mediaAnim === 'pmMediaIn' && firstOpen.imgAnim === 'pmImgIn' && firstOpen.firstAnim === 'pmRiseIn' && firstOpen.firstOp < 0.5 && blurRadius(firstOpen.firstFilter) > 1, firstOpen);
    const copyFrames = openSamples.filter((s) => s.firstAnim === 'pmRiseIn');
    ok('product modal: copy sharpens progressively to full opacity', copyFrames.length > 20 && copyFrames[0].firstOp < 0.5 && copyFrames[copyFrames.length - 1].firstOp === 1 && blurRadius(copyFrames[copyFrames.length - 1].firstFilter) === 0, { frames: copyFrames.length, first: copyFrames[0] && copyFrames[0].firstOp, last: copyFrames[copyFrames.length - 1] && copyFrames[copyFrames.length - 1].firstFilter });
    ok('product modal: media blur resolves to 0', openSamples[0].mediaBlur > 2 && openSamples[openSamples.length - 1].mediaBlur === 0, { start: openSamples[0] && openSamples[0].mediaBlur, end: lastOpen && lastOpen.mediaBlur });
    ok('product modal: content + focus are final', await page.evaluate(() => {
      const m = document.querySelector('#productModal');
      const d = m.querySelector('.modal__dialog');
      const first = m.querySelector('.pm__content > *');
      const cs = getComputedStyle(d);
      return m.classList.contains('is-open') && m.getAttribute('aria-hidden') === 'false' && cs.opacity === '1' && cs.filter === 'none' && cs.transform === 'none' && getComputedStyle(first).opacity === '1' && m.contains(document.activeElement) && document.body.classList.contains('no-scroll');
    }));

    // Close: soft exit with intermediate frames, then hidden
    await page.evaluate(() => window.__modalSamples.start());
    await page.locator('#productModal .modal__close').click();
    await page.waitForTimeout(560);
    await page.evaluate(() => window.__modalSamples.stop());
    const closeSamples = await page.evaluate(() => window.__modalSamples.read());
    const closingFrames = closeSamples.filter((s) => s.mop > 0.03 && s.mop < 0.97);
    const lastClose = closeSamples[closeSamples.length - 1];
    ok('modal close: fades out over several frames (not a snap)', closingFrames.length >= 4 && closeSamples.filter((s) => s.op > 0.03 && s.op < 0.97).length >= 3, { closingFrames: closingFrames.length });
    ok('modal close: ends hidden + unlocked + aria-hidden', lastClose.vis === 'hidden' && lastClose.mop === 0 && lastClose.op === 0 && lastClose.hidden === 'true' && await page.evaluate(() => !document.body.classList.contains('no-scroll')) && await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('product-card')), lastClose);

    // Re-open a different product (one of the home preview cards): staging must replay
    await page.evaluate(() => window.__modalSamples.start());
    await page.locator('.product-card[data-open-product="wrap"]').click();
    await page.waitForTimeout(260);
    await page.evaluate(() => window.__modalSamples.stop());
    const reopen = (await page.evaluate(() => window.__modalSamples.read())).filter((s) => s.open);
    ok('product modal: opening another product replays the staging', reopen.length > 5 && reopen[0].op < 0.85 && reopen[0].firstAnim === 'pmRiseIn' && reopen[0].firstOp < 0.9, { frames: reopen.length, first: reopen[0] });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(420);

    /* ---------- 5. Back-to-top flight ---------- */
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.querySelector('#tin-tuc').scrollIntoView({ block: 'start' });
      document.documentElement.style.scrollBehavior = '';
    });
    await page.waitForTimeout(1200);
    const topStart = await page.evaluate(() => {
      const b = document.querySelector('#backToTop');
      return { y: Math.round(window.scrollY), visible: b.classList.contains('is-visible'), op: getComputedStyle(b).opacity };
    });
    ok('back-to-top: button visible above 680px', topStart.y > 680 && topStart.visible, topStart);
    await installTopSampler(page);
    await page.evaluate(() => window.__topSamples.start());
    await page.locator('#backToTop').click();
    await page.waitForTimeout(3300);
    await page.evaluate(() => window.__topSamples.stop());
    const topSamples = await page.evaluate(() => window.__topSamples.read());
    const retFrames = topSamples.filter((s) => s.ret);
    const retFirst = retFrames[0];
    const retLast = retFrames[retFrames.length - 1];
    const flightMs = retLast && retFirst ? retLast.t - retFirst.t : 0;
    const topYs = topSamples.map((s) => s.y);
    ok('back-to-top: eased flight (~1.15s) with many intermediate positions', retFrames.length > 35 && flightMs > 950 && flightMs < 1400 && topYs.every((v, i) => i === 0 || v <= topYs[i - 1]) && topYs[0] > 2000 && topYs[topYs.length - 1] === 0, { retFrames: retFrames.length, flightMs, start: topYs[0], end: topYs[topYs.length - 1] });
    const ringOn = retFrames.filter((s) => parseFloat(s.ringOp) > 0.9).length;
    ok('back-to-top: ring + arrow launch animation active during flight', ringOn > retFrames.length * 0.65 && retFrames[retFrames.length - 1].ringOp === '1' && retFrames.every((s) => s.ringBg.indexOf('conic-gradient') === 0 && s.iconAnim === 'topArrow') && retFrames.some((s) => s.visible), { retFrames: retFrames.length, ringOn, firstRing: retFirst && retFirst.ringOp, iconAnim: retFirst && retFirst.iconAnim });
    const progs = retFrames.map((s) => parseFloat(s.prog || '0')).filter((v) => !isNaN(v));
    ok('back-to-top: progress ring advances monotonically to 1', progs.length > 30 && progs[0] < 0.1 && progs[progs.length - 1] > 0.95 && progs.every((v, i) => i === 0 || v >= progs[i - 1] - 0.001), { first: progs[0], last: progs[progs.length - 1] });
    const heroFocus = topSamples.filter((s) => s.focusing > 0);
    ok('back-to-top: hero refocuses (blur -> sharp) after landing', heroFocus.length > 25 && heroFocus[0].y === 0, { heroFocusFrames: heroFocus.length });
    ok('back-to-top: button resets, hides, scrollspy returns to top', await page.evaluate(() => {
      const b = document.querySelector('#backToTop');
      const active = [...document.querySelectorAll('.nav-link.is-active')].map((a) => a.dataset.nav);
      return window.scrollY === 0 && !b.classList.contains('is-returning') && !b.classList.contains('is-visible') && b.style.getPropertyValue('--top-progress') === '' && getComputedStyle(b, '::before').opacity === '0' && active.join(',') === 'trang-chu' && document.querySelectorAll('.is-focusing').length === 0 && document.documentElement.style.scrollBehavior === '';
    }));

    /* ---------- 6. In-page CTA + brand link ("Về đầu trang") ---------- */
    await page.locator('.hero__actions a[href="#san-pham"]').click();
    await page.waitForTimeout(120);
    ok('hero CTA anchor uses the same eased scroll', await page.evaluate(() => document.documentElement.classList.contains('is-smooth-scrolling')));
    await page.waitForFunction(() => !document.documentElement.classList.contains('is-smooth-scrolling'), null, { timeout: 3000 });
    await page.waitForFunction(() => document.querySelectorAll('#san-pham .is-focusing').length > 0, null, { timeout: 2000 });
    ok('hero CTA anchor triggers focus-in + hash', await page.evaluate(() => location.hash === '#san-pham' && document.querySelector('#san-pham').getBoundingClientRect().top > 50));
    await page.waitForTimeout(1700);
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 4200);
      document.documentElement.style.scrollBehavior = '';
    });
    await page.waitForTimeout(500);
    await page.locator('.site-header .brand').click();
    await page.waitForTimeout(150);
    ok('brand link to #trang-chu animates to top', await page.evaluate(() => document.documentElement.classList.contains('is-smooth-scrolling') && window.scrollY > 0));
    await page.waitForFunction(() => !document.documentElement.classList.contains('is-smooth-scrolling'), null, { timeout: 3000 });
    await page.waitForFunction(() => document.querySelectorAll('#trang-chu .is-focusing').length > 0, null, { timeout: 2000 });
    ok('brand link lands at y=0 and refocuses hero', await page.evaluate(() => window.scrollY === 0 && location.hash === '#trang-chu' && document.querySelectorAll('#trang-chu .is-focusing').length >= 6));
    await page.waitForTimeout(1900);
    ok('hero focus-in cleans up', await page.evaluate(() => document.querySelectorAll('.is-focusing').length === 0 && getComputedStyle(document.querySelector('.hero__title')).filter === 'none'));

    ok('desktop: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ======================= MOBILE 390x844 ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1300);
    await installSectionSampler(page, 'tin-tuc');
    await page.locator('#menuToggle').tap();
    await page.waitForTimeout(600);
    await page.evaluate(() => window.__secSamples.start());
    await page.locator('#mobileMenu a[href="#tin-tuc"]').first().tap();
    await page.waitForTimeout(180);
    const mobileEarly = await page.evaluate(() => ({
      smooth: document.documentElement.classList.contains('is-smooth-scrolling'),
      menuOpen: document.querySelector('#mobileMenu').classList.contains('is-open'),
      locked: document.body.classList.contains('no-scroll'),
      hash: location.hash
    }));
    ok('mobile: menu closes + scroll tween starts', mobileEarly.smooth && !mobileEarly.menuOpen && !mobileEarly.locked && mobileEarly.hash === '#tin-tuc', mobileEarly);
    await page.waitForFunction(() => document.querySelectorAll('#tin-tuc .is-focusing').length > 0, null, { timeout: 4000 });
    await page.waitForTimeout(1750);
    await page.evaluate(() => window.__secSamples.stop());
    const mSamples = await page.evaluate(() => window.__secSamples.read());
    const mFocus = mSamples.filter((s) => s.n > 0);
    const mY = mSamples.map((s) => s.y);
    ok('mobile: eased scroll with intermediate frames, no jump', new Set(mY).size > 20, { distinct: new Set(mY).size });
    ok('mobile: focus-in plays (blur -> sharp) + reveals news preview blocks', mFocus.length > 15 && mFocus[0].blur > 4 && mFocus[0].op < 0.75 && mFocus[mFocus.length - 1].blur < 1.2 && Math.max(...mFocus.map((s) => s.n)) === 4, { frames: mFocus.length, first: mFocus[0], last: mFocus[mFocus.length - 1] });
    ok('mobile: lands below header, no focus classes left, no overflow', await page.evaluate(() => {
      const top = document.querySelector('#tin-tuc').getBoundingClientRect().top;
      const head = document.querySelector('#siteHeader').getBoundingClientRect().bottom;
      return top >= head + 4 && top <= head + 34 && document.querySelectorAll('.is-focusing').length === 0 && document.documentElement.scrollWidth - document.documentElement.clientWidth === 0 && document.querySelectorAll('#tin-tuc [data-reveal].is-revealed').length === document.querySelectorAll('#tin-tuc [data-reveal]').length;
    }));
    ok('mobile: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ======================= REDUCED MOTION ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);

    ok('reduced motion: reveal items visible, no blur filter', await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].every((el) => el.classList.contains('is-revealed') && getComputedStyle(el).filter === 'none' && getComputedStyle(el).opacity === '1')));

    await page.locator('.nav-link[href="#thanh-vien"]').click();
    await page.waitForTimeout(120);
    ok('reduced motion: menu jump is instant, no tween, no focus blur', await page.evaluate(() => {
      const top = document.querySelector('#thanh-vien').getBoundingClientRect().top;
      return window.scrollY > 1000 && top > 40 && top < 140 && !document.documentElement.classList.contains('is-smooth-scrolling') && document.querySelectorAll('.is-focusing').length === 0 && getComputedStyle(document.querySelector('#thanh-vien .section-head')).filter === 'none' && document.documentElement.style.scrollBehavior === '';
    }));

    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.querySelector('.product-card[data-open-product="rsc"]').scrollIntoView({ block: 'center' });
      document.documentElement.style.scrollBehavior = '';
    });
    await page.waitForTimeout(300);
    await page.locator('.product-card[data-open-product="rsc"]').click();
    await page.waitForTimeout(120);
    ok('reduced motion: product modal opens sharp and immediately (no staging)', await page.evaluate(() => {
      const m = document.querySelector('#productModal');
      const d = m.querySelector('.modal__dialog');
      const media = m.querySelector('.pm__media');
      const img = m.querySelector('.pm__media img');
      const first = m.querySelector('.pm__content > *');
      const cs = getComputedStyle(d);
      return m.classList.contains('is-open') && cs.opacity === '1' && cs.filter === 'none' && cs.transform === 'none' && getComputedStyle(media).animationName === 'none' && getComputedStyle(img).animationName === 'none' && getComputedStyle(first).animationName === 'none' && getComputedStyle(first).opacity === '1' && getComputedStyle(first).filter === 'none';
    }));
    await page.locator('#productModal .modal__close').click();
    await page.waitForTimeout(80);
    ok('reduced motion: modal closes immediately', await page.evaluate(() => {
      const m = document.querySelector('#productModal');
      return m.getAttribute('aria-hidden') === 'true' && getComputedStyle(m).visibility === 'hidden' && !document.body.classList.contains('no-scroll');
    }));

    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 5200);
      document.documentElement.style.scrollBehavior = '';
    });
    await page.waitForTimeout(350);
    await page.locator('#backToTop').click();
    await page.waitForTimeout(120);
    ok('reduced motion: back-to-top jumps instantly, no ring/animation', await page.evaluate(() => {
      const b = document.querySelector('#backToTop');
      return window.scrollY === 0 && !b.classList.contains('is-returning') && b.style.getPropertyValue('--top-progress') === '' && document.querySelectorAll('.is-focusing').length === 0 && document.documentElement.style.scrollBehavior === '';
    }));
    ok('reduced motion: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  await browser.close();
  console.log('\nMOTION RESULT pass=' + pass + ' fail=' + fail);
})();
