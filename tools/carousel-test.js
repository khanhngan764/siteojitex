/* Interaction + accessibility tests for the "Khoảnh khắc Ojitex" carousel. */
const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');

const URL = require('./test-url.js');
const TOUR_URL = URL.replace(/\/$/, '') + '/gioi-thieu';
let pass = 0;
let fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra === undefined ? '' : (typeof extra === 'string' ? extra : JSON.stringify(extra))); process.exitCode = 1; }
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function watch(page, errors) {
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
}

async function state(page) {
  return page.evaluate(() => {
    const c = document.querySelector('#ojitexCarousel');
    const slides = [...document.querySelectorAll('.tour-slide')];
    const thumbs = [...document.querySelectorAll('.tour-thumb')];
    const activeIdx = slides.findIndex(s => s.classList.contains('is-active'));
    const bar = document.querySelector('.tour-thumb.is-active .tour-thumb__bar i');
    const m = bar && bar.style.transform.match(/scaleX\(([^)]+)\)/);
    return {
      idx: activeIdx,
      total: slides.length,
      current: (document.querySelector('#tourCurrent') || {}).textContent,
      status: (document.querySelector('#tourStatusText') || {}).textContent,
      pausedIcon: c.classList.contains('is-paused'),
      sectionPaused: document.querySelector('.tour').classList.contains('is-tour-paused'),
      toggleLabel: document.querySelector('#tourToggle').getAttribute('aria-label'),
      progress: m ? parseFloat(m[1]) : null,
      activeThumbs: thumbs.map((t, i) => t.classList.contains('is-active') ? i : -1).filter(i => i >= 0),
      ariaCurrent: thumbs.map((t, i) => t.getAttribute('aria-current') === 'true' ? i : -1).filter(i => i >= 0),
      hiddenSlides: slides.map((s, i) => s.getAttribute('aria-hidden') === 'true' ? i : -1).filter(i => i >= 0),
      announcer: (document.querySelector('#tourAnnouncer') || {}).textContent,
      title: (slides[activeIdx] ? slides[activeIdx].querySelector('h3').textContent : ''),
      dragging: document.querySelector('#tourViewport').classList.contains('is-dragging'),
      inlineTransform: slides[activeIdx] ? slides[activeIdx].style.transform : ''
    };
  });
}

/* Focus the last tabbable element before the carousel root (on the standalone
   /gioi-thieu page this is the last About-topic tab, not the About link). */
async function focusBeforeTour(page) {
  await page.evaluate(() => {
    const sel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const list = [...document.querySelectorAll(sel)].filter((el) => {
      if (el.closest('[hidden], [aria-hidden="true"]')) return false;
      const cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    });
    const root = document.querySelector('#ojitexCarousel');
    const prev = list[list.indexOf(root) - 1];
    if (prev) prev.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'center' });
  });
}

async function scrollToTour(page, offset) {
  await page.evaluate((off) => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('#tourFrame');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off);
  }, offset);
}

async function waitRunning(page) {
  await page.waitForFunction(() => document.querySelector('#tourStatusText').textContent.indexOf('Đang tự động trình chiếu') === 0, null, { timeout: 3000 });
}

async function waitIndex(page, idx, timeout) {
  await page.waitForFunction((n) => [...document.querySelectorAll('.tour-slide')].findIndex(s => s.classList.contains('is-active')) === n, idx, { timeout: timeout || 8000 });
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });

  /* ============================ DESKTOP ============================ */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const page = await ctx.newPage();
    const errors = [];
    await watch(page, errors);
    await page.goto(TOUR_URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);

    // Off-screen: autoplay must wait until the carousel is visible
    let st = await state(page);
    ok('initial: slide 1 active, 0..5 hidden, thumb 1 current', st.idx === 0 && st.current === '01' && st.total === 6 && st.hiddenSlides.join(',') === '1,2,3,4,5' && st.activeThumbs.join(',') === '0' && st.ariaCurrent.join(',') === '0', st);
    ok('off-screen: ready but not rotating', st.status === 'Sẵn sàng trình chiếu · 6 giây / ảnh' && st.sectionPaused === true && st.pausedIcon === false, st);
    await page.waitForTimeout(900);
    st = await state(page);
    ok('off-screen: progress stays at 0', st.idx === 0 && st.progress === 0, st);

    // Scroll into view -> starts rotating
    await scrollToTour(page, 110);
    await page.mouse.move(2, 2);
    await waitRunning(page);
    st = await state(page);
    ok('in view: auto-play running with pause icon + label', st.pausedIcon === false && st.sectionPaused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu', st);
    const p1 = st.progress;
    await page.waitForTimeout(800);
    st = await state(page);
    ok('progress bar advances continuously', st.progress > p1 + 0.08 && st.idx === 0, { p1, p2: st.progress });

    // Autoplay advances after ~6s
    const t0 = Date.now();
    await waitIndex(page, 1, 8000);
    const elapsed = Date.now() - t0;
    st = await state(page);
    ok('auto-play moves to slide 2 after interval', st.idx === 1 && st.current === '02' && st.activeThumbs.join(',') === '1' && st.ariaCurrent.join(',') === '1' && st.hiddenSlides.includes(0) && !st.hiddenSlides.includes(1), st);
    ok('auto-play timing is close to 6s (remaining)', elapsed > 4200 && elapsed < 7000, elapsed);
    ok('auto-play stays silent for screen readers', st.announcer === '', st.announcer);
    ok('slide 2 image loaded', await page.evaluate(() => { const i = document.querySelectorAll('.tour-slide')[1].querySelector('img'); return i.complete && i.naturalWidth === 1600; }));

    // Hover pauses, leaving resumes
    const fb = await page.locator('#tourFrame').boundingBox();
    await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2);
    await page.waitForTimeout(200);
    st = await state(page);
    ok('hover pauses auto-play + status', st.status === 'Tạm dừng khi tương tác · Tự chạy lại khi rời khỏi ảnh' && st.sectionPaused === true && st.pausedIcon === false, st);
    const h1 = st.progress;
    await page.waitForTimeout(1100);
    st = await state(page);
    ok('hover: progress + slide stay frozen', st.idx === 1 && Math.abs(st.progress - h1) < 0.004, { h1, h2: st.progress });
    await page.mouse.move(2, 2);
    await page.waitForTimeout(250);
    await waitRunning(page);
    const h3 = (await state(page)).progress;
    await page.waitForTimeout(800);
    st = await state(page);
    ok('mouse leave resumes from paused progress', st.status.indexOf('Đang tự động') === 0 && st.sectionPaused === false && st.progress > h3 + 0.06, { h3, h4: st.progress });

    // Prev / next buttons
    await page.locator('#tourNext').click();
    await page.waitForTimeout(120);
    st = await state(page);
    ok('next button advances slide + updates count', st.idx === 2 && st.current === '03' && st.activeThumbs.join(',') === '2', st);
    ok('manual navigation updates live announcer', st.announcer === 'Ảnh 3 trên 6: Sắc màu chuẩn từng chi tiết', st.announcer);
    await page.locator('#tourPrev').click();
    await page.waitForTimeout(120);
    st = await state(page);
    ok('prev button goes back', st.idx === 1 && st.current === '02' && st.announcer === 'Ảnh 2 trên 6: Nhịp chạy của những cỗ máy', st);
    await page.locator('#tourPrev').click();
    await page.locator('#tourPrev').click();
    await page.waitForTimeout(120);
    st = await state(page);
    ok('prev from slide 1 wraps to slide 6', st.idx === 5 && st.current === '06', st);
    await page.locator('#tourNext').click();
    await page.waitForTimeout(120);
    st = await state(page);
    ok('next from slide 6 wraps to slide 1', st.idx === 0 && st.current === '01', st);

    // Thumbnail picker
    await page.locator('.tour-thumb').nth(3).click();
    await page.waitForTimeout(300);
    st = await state(page);
    ok('thumbnail 4 activates slide 4', st.idx === 3 && st.current === '04' && st.activeThumbs.join(',') === '3' && st.ariaCurrent.join(',') === '3', st);
    ok('slide titles/visibility match thumbnail 4', st.title === 'Chính xác trong từng chuyển động' && st.hiddenSlides.join(',') === '0,1,2,4,5' && st.announcer === 'Ảnh 4 trên 6: Chính xác trong từng chuyển động', st);
    ok('clicking a thumbnail resets progress bar', st.progress === 0, st.progress);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(200);
    await waitRunning(page);

    // Explicit pause via toggle button
    await page.locator('#tourToggle').click();
    await page.waitForTimeout(200);
    st = await state(page);
    ok('pause button sets paused state + label', st.pausedIcon === true && st.sectionPaused === true && st.status === 'Đã tạm dừng · Nhấn phát để xem tiếp' && st.toggleLabel === 'Tiếp tục tự động trình chiếu', st);
    const pPaused = st.progress;
    await page.mouse.move(2, 2);
    await page.waitForTimeout(1000);
    st = await state(page);
    ok('explicit pause freezes progress/position after mouse leaves', st.idx === 3 && (Math.abs(st.progress - pPaused) < 0.004 || st.progress === pPaused) && st.pausedIcon === true && st.sectionPaused === true, { pPaused, st });

    // Explicit play via toggle (mouse stays over the control)
    await page.locator('#tourToggle').click();
    await page.waitForTimeout(250);
    st = await state(page);
    ok('play button resumes immediately even with pointer over carousel', st.pausedIcon === false && st.status.indexOf('Đang tự động') === 0 && st.sectionPaused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu', st);
    const r1 = st.progress;
    await page.waitForTimeout(800);
    st = await state(page);
    ok('progress resumes after explicit play', st.progress > r1 + 0.06 && st.idx === 3, { r1, r2: st.progress });
    await page.mouse.move(2, 2);
    await page.waitForTimeout(250);
    st = await state(page);
    ok('still playing after pointer leaves following explicit play', st.status.indexOf('Đang tự động') === 0 && st.sectionPaused === false, st);

    // Keyboard: Tab into the carousel from the previous focusable (last About-topic tab on /gioi-thieu)
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    await focusBeforeTour(page);
    await page.waitForTimeout(300);
    await page.mouse.move(2, 2);
    await page.keyboard.press('Tab');
    const focusedId = await page.evaluate(() => document.activeElement && document.activeElement.id);
    ok('Tab from the previous focusable lands on carousel root', focusedId === 'ojitexCarousel', focusedId);
    await page.waitForTimeout(200);
    st = await state(page);
    ok('keyboard focus inside pauses auto-play', st.status === 'Tạm dừng khi tương tác · Tự chạy lại khi rời khỏi ảnh' && st.sectionPaused === true && st.pausedIcon === false, st);
    const kBefore = st.idx;
    const kProgress = st.progress;
    await page.waitForTimeout(900);
    st = await state(page);
    ok('keyboard focus freezes progress', st.idx === kBefore && Math.abs(st.progress - kProgress) < 0.004, { kProgress, p: st.progress });

    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(120);
    st = await state(page);
    ok('ArrowRight goes to next slide', st.idx === kBefore + 1 && st.current === '0' + (kBefore + 2) && /^Ảnh \d+ trên 6: /.test(st.announcer), st);
    ok('focus stays on carousel root after ArrowRight', await page.evaluate(() => document.activeElement.id === 'ojitexCarousel'));
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Home');
    await page.waitForTimeout(120);
    st = await state(page);
    ok('ArrowLeft + Home return to slide 1', st.idx === 0 && st.current === '01' && st.announcer === 'Ảnh 1 trên 6: Nơi hành trình bắt đầu', st);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(100);
    st = await state(page);
    ok('ArrowLeft wraps to slide 6', st.idx === 5 && st.current === '06', st);
    await page.keyboard.press('End');
    await page.waitForTimeout(100);
    st = await state(page);
    ok('End keeps slide 6 active', st.idx === 5, st);
    await page.keyboard.press('Home');
    await page.keyboard.press('Space');
    await page.waitForTimeout(150);
    st = await state(page);
    ok('Space on focused carousel pauses explicitly', st.pausedIcon === true && st.status === 'Đã tạm dừng · Nhấn phát để xem tiếp' && st.idx === 0, st);
    await page.keyboard.press('Space');
    await page.waitForTimeout(250);
    st = await state(page);
    ok('Space again plays + arms playback despite focus', st.pausedIcon === false && st.status.indexOf('Đang tự động') === 0 && st.sectionPaused === false, st);
    const a1 = st.progress;
    await page.waitForTimeout(800);
    st = await state(page);
    ok('armed playback advances progress with focus inside', st.progress > a1 + 0.06, { a1, a2: st.progress });

    // Tabbing inside keeps armed playback; leaving the carousel resets pause-on-focus
    await page.keyboard.press('Tab');
    let focusInfo = await page.evaluate(() => ({ id: document.activeElement.id, inside: document.querySelector('#ojitexCarousel').contains(document.activeElement) }));
    ok('Tab moves focus to first control inside carousel', focusInfo.inside && focusInfo.id === 'tourPrev', focusInfo);
    await page.keyboard.press('Tab');
    focusInfo = await page.evaluate(() => ({ id: document.activeElement.id, inside: document.querySelector('#ojitexCarousel').contains(document.activeElement) }));
    ok('Tab moves focus to play/pause control, still playing', focusInfo.inside && focusInfo.id === 'tourToggle' && (await state(page)).status.indexOf('Đang tự động') === 0, focusInfo);

    // Moving focus outside the carousel (without scrolling it away) resumes play
    const beforeLeave = await state(page);
    await page.evaluate(() => { document.querySelector('.brand').focus({ preventScroll: true }); });
    focusInfo = await page.evaluate(() => ({ inside: document.querySelector('#ojitexCarousel').contains(document.activeElement), cls: document.activeElement.className }));
    ok('focus can leave the carousel without scrolling it out of view', !focusInfo.inside && /brand/.test(focusInfo.cls), focusInfo);
    await page.waitForTimeout(200);
    st = await state(page);
    ok('playback continues after focus leaves', st.status.indexOf('Đang tự động') === 0 && st.sectionPaused === false, st);
    await page.waitForTimeout(700);
    st = await state(page);
    ok('progress keeps advancing after focus leaves', st.progress > beforeLeave.progress + 0.05 || st.progress < beforeLeave.progress, { before: beforeLeave.progress, after: st.progress });

    // Keyboard activation of prev/next buttons via Enter
    await focusBeforeTour(page);
    await page.keyboard.press('Tab'); // carousel root (pauses again on fresh keyboard entry)
    await page.waitForTimeout(150);
    st = await state(page);
    ok('fresh keyboard entry pauses again', st.sectionPaused === true && st.status === 'Tạm dừng khi tương tác · Tự chạy lại khi rời khỏi ảnh', st);
    await page.keyboard.press('Tab'); // prev button
    const beforeEnter = (await state(page)).idx;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
    st = await state(page);
    ok('Enter on focused prev button navigates', st.idx === (beforeEnter + 5) % 6, { beforeEnter, idx: st.idx });

    // Drag / swipe with the mouse while explicitly paused
    await page.locator('#tourToggle').click(); // pauses (currently playing due to Enter activation? inspect state instead below)
    await page.waitForTimeout(150);
    st = await state(page);
    if (!st.pausedIcon) { await page.locator('#tourToggle').click(); await page.waitForTimeout(150); st = await state(page); }
    ok('explicitly paused before drag tests', st.pausedIcon === true, st);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(150);
    const fb2 = await page.locator('#tourFrame').boundingBox();
    const cx = fb2.x + fb2.width * 0.55;
    const cy = fb2.y + fb2.height * 0.45;
    const dragStart = (await state(page)).idx;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - 60, cy, { steps: 4 });
    const midDrag = await state(page);
    await page.mouse.move(cx - 170, cy, { steps: 8 });
    const midDragSlide = await page.evaluate(() => document.querySelector('.tour-slide.is-active').style.transform);
    await page.mouse.up();
    await page.waitForTimeout(300);
    st = await state(page);
    ok('drag shows grabbing state + rubber-band feedback', midDrag.dragging === true && /translate3d\(-?\d/.test(midDragSlide), { midDrag, midDragSlide });
    ok('mouse drag left advances one slide (wraps)', st.idx === (dragStart + 1) % 6 && st.dragging === false && st.inlineTransform === '', { dragStart, st });
    ok('announcer updates after drag navigation', /^Ảnh \d+ trên 6: /.test(st.announcer), st.announcer);

    // Vertical drag must not navigate
    const vStart = st.idx;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 6, cy - 140, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    st = await state(page);
    ok('vertical drag does not change slide', st.idx === vStart && st.dragging === false, { vStart, idx: st.idx });

    // Short drag below threshold does not navigate
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - 22, cy, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    st = await state(page);
    ok('short drag below threshold does not navigate', st.idx === vStart && st.inlineTransform === '', { vStart, idx: st.idx });
    await page.mouse.move(2, 2);

    // Layout metrics desktop
    const metrics = await page.evaluate(() => {
      const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
      const cap = r('.tour-slide.is-active .tour-slide__caption');
      const frame = r('#tourFrame');
      const nav = r('.tour__nav');
      const p = document.querySelector('.tour-slide.is-active .tour-slide__caption p');
      return {
        frame, cap, nav,
        pClamped: p.scrollHeight > p.clientHeight + 1,
        navInsideFrame: nav.l >= frame.l && nav.t >= frame.t && nav.r <= frame.r && nav.b <= frame.b,
        capInsideFrame: cap.l >= frame.l && cap.b <= frame.b + 1 && cap.r <= frame.r,
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        cw: document.querySelector('#ojitexCarousel').scrollWidth - document.querySelector('#ojitexCarousel').clientWidth,
        activeImg: (() => { const i = document.querySelector('.tour-slide.is-active img'); return i.currentSrc.split('/').pop(); })()
      };
    });
    ok('desktop layout: controls + caption inside frame, no clipping/overflow', metrics.navInsideFrame && metrics.capInsideFrame && !metrics.pClamped && metrics.pageOverflow === 0 && metrics.cw === 0, metrics);

    // All images in carousel loaded
    const imgsOk = await page.evaluate(() => [...document.querySelectorAll('.tour img')].every(i => i.complete && i.naturalWidth > 0));
    ok('all 12 carousel images (6 slides + 6 thumbs) loaded', imgsOk);
    ok('desktop: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ====================== MOBILE 390x844 (touch) ====================== */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errors = [];
    await watch(page, errors);
    await page.goto(TOUR_URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    await scrollToTour(page, 80);
    await waitRunning(page);
    let st = await state(page);
    ok('mobile: auto-play starts in view', st.idx === 0 && st.status.indexOf('Đang tự động') === 0, st);

    // Mobile layout checks
    let metrics = await page.evaluate(() => {
      const dock = document.querySelector('#tourDock');
      const thumbs = [...document.querySelectorAll('.tour-thumb')];
      const r = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
      const active = thumbs[0];
      const d = r(dock), a = r(active);
      const names = thumbs.map(t => { const n = t.querySelector('.tour-thumb__name'); return { text: n.textContent.trim(), cut: n.scrollWidth > n.clientWidth + 1 }; });
      const frame = document.querySelector('#tourFrame');
      const cap = document.querySelector('.tour-slide.is-active .tour-slide__caption');
      const p = cap.querySelector('p');
      return {
        dockScrollable: dock.scrollWidth > dock.clientWidth + 10,
        dockOverflowX: getComputedStyle(dock).overflowX,
        firstThumbVisible: a.l >= d.l - 1 && a.r <= d.r + 1,
        names,
        frameRatio: +(frame.getBoundingClientRect().width / frame.getBoundingClientRect().height).toFixed(3),
        capInsideFrame: cap.getBoundingClientRect().bottom <= frame.getBoundingClientRect().bottom + 1,
        pClamped: p.scrollHeight > p.clientHeight + 1,
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        tipMobile: getComputedStyle(document.querySelector('.tour__tip-mobile')).display,
        tipDesktop: getComputedStyle(document.querySelector('.tour__tip-desktop')).display
      };
    });
    ok('mobile: dock is a horizontal filmstrip, first thumb fully visible', metrics.dockScrollable && metrics.dockOverflowX === 'auto' && metrics.firstThumbVisible, metrics);
    ok('mobile: no thumbnail label is truncated', metrics.names.every(n => !n.cut), metrics.names);
    ok('mobile: portrait 4/5 stage, caption inside, no clamp/overflow', Math.abs(metrics.frameRatio - 0.8) < 0.01 && metrics.capInsideFrame && !metrics.pClamped && metrics.pageOverflow === 0, metrics);
    ok('mobile: swipe hint shown instead of keyboard hint', metrics.tipMobile !== 'none' && metrics.tipDesktop === 'none', metrics);

    // Autoplay advances + active thumbnail is brought into view
    await waitIndex(page, 1, 8000);
    await page.waitForTimeout(700);
    st = await state(page);
    metrics = await page.evaluate(() => {
      const dock = document.querySelector('#tourDock');
      const th = document.querySelectorAll('.tour-thumb')[1];
      const d = dock.getBoundingClientRect(), t = th.getBoundingClientRect();
      return { left: Math.round(dock.scrollLeft), visible: t.left >= d.left - 1 && t.right <= d.right + 1, active: th.classList.contains('is-active') };
    });
    ok('mobile: auto-play advances and keeps active thumb visible in dock', st.idx === 1 && st.current === '02' && metrics.active && metrics.visible, { st, metrics });

    // Pause with tap on the toggle for deterministic swipe tests
    await page.locator('#tourToggle').tap();
    await page.waitForTimeout(250);
    st = await state(page);
    ok('mobile: tapping play/pause pauses', st.pausedIcon === true && st.status === 'Đã tạm dừng · Nhấn phát để xem tiếp', st);

    // Real touch swipe through CDP
    const client = await ctx.newCDPSession(page);
    const fb = await page.locator('#tourFrame').boundingBox();
    const cx = Math.round(fb.x + fb.width / 2);
    const cy = Math.round(fb.y + fb.height * 0.42);
    async function swipe(fromX, toX, y) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fromX, y: y, id: 1 }] });
      const steps = 10;
      for (let i = 1; i <= steps; i++) {
        const x = Math.round(fromX + (toX - fromX) * (i / steps));
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x, y: y, id: 1 }] });
        await sleep(16);
      }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    const s0 = (await state(page)).idx;
    await swipe(cx + 100, cx - 110, cy);
    await page.waitForTimeout(600);
    st = await state(page);
    ok('mobile: touch swipe left advances one slide', st.idx === (s0 + 1) % 6 && st.dragging === false && st.inlineTransform === '', { s0, st });
    await page.waitForTimeout(500);
    metrics = await page.evaluate(() => {
      const dock = document.querySelector('#tourDock');
      const th = document.querySelector('.tour-thumb.is-active');
      const d = dock.getBoundingClientRect(), t = th.getBoundingClientRect();
      return { visible: t.left >= d.left - 1 && t.right <= d.right + 1, left: Math.round(dock.scrollLeft), activeIdx: [...document.querySelectorAll('.tour-thumb')].indexOf(th) };
    });
    ok('mobile: swipe brings active thumb into view', metrics.visible && metrics.activeIdx === st.idx, metrics);

    await swipe(cx - 110, cx + 100, cy);
    await page.waitForTimeout(500);
    const s2 = await state(page);
    ok('mobile: touch swipe right goes back', s2.idx === s0, { s0, idx: s2.idx });

    // Tap a far thumbnail after scrolling the dock
    await page.evaluate(() => { const d = document.querySelector('#tourDock'); d.scrollLeft = d.scrollWidth; });
    await page.waitForTimeout(250);
    await page.locator('.tour-thumb').nth(5).tap();
    await page.waitForTimeout(350);
    st = await state(page);
    ok('mobile: tapping the last thumbnail opens slide 6', st.idx === 5 && st.current === '06' && st.announcer === 'Ảnh 6 trên 6: Một hành trình, một gia đình', st);

    // Tap toggle to resume, confirm progress runs without hover
    await page.locator('#tourToggle').tap();
    await page.waitForTimeout(700);
    st = await state(page);
    ok('mobile: tapping play resumes and progress advances', st.pausedIcon === false && st.status.indexOf('Đang tự động') === 0 && st.progress > 0.05, st);

    ok('mobile: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ====================== SMALL 320x700 + TABLET 820 ====================== */
  for (const [label, w, h] of [['320', 320, 700], ['375', 375, 812], ['600', 600, 900], ['820', 820, 1000]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(TOUR_URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await scrollToTour(page, 70);
    await page.waitForTimeout(900);
    // make sure the last slide has the longest caption for the clamp check
    await page.evaluate(() => { document.querySelectorAll('.tour-thumb')[3].click(); });
    await page.waitForTimeout(1300);
    const m = await page.evaluate(() => {
      const dock = document.querySelector('#tourDock');
      const thumbs = [...document.querySelectorAll('.tour-thumb')];
      const names = thumbs.map(t => { const n = t.querySelector('.tour-thumb__name'); return { text: n.textContent.trim(), cut: n.scrollWidth > n.clientWidth + 1 }; });
      const frame = document.querySelector('#tourFrame').getBoundingClientRect();
      const cap = document.querySelector('.tour-slide.is-active .tour-slide__caption').getBoundingClientRect();
      const nav = document.querySelector('.tour__nav').getBoundingClientRect();
      const p = document.querySelector('.tour-slide.is-active .tour-slide__caption p');
      const h3 = document.querySelector('.tour-slide.is-active .tour-slide__caption h3').getBoundingClientRect();
      return {
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        dockScrollable: dock.scrollWidth > dock.clientWidth + 5,
        flex: getComputedStyle(dock).display === 'flex',
        names,
        frame: [Math.round(frame.width), Math.round(frame.height)],
        capInside: cap.top >= frame.top && cap.bottom <= frame.bottom + 1 && h3.top >= frame.top,
        navInside: nav.left >= frame.left && nav.top >= frame.top && nav.right <= frame.right && nav.bottom <= frame.bottom,
        pClamped: p.scrollHeight > p.clientHeight + 1,
        title: document.querySelector('.tour-slide.is-active h3').textContent
      };
    });
    const namesOk = m.names.every(n => !n.cut);
    const frameOk = label === '820' ? m.frame[0] > 650 : true;
    ok(label + 'px: no page overflow, no clipped labels/caption', m.pageOverflow === 0 && namesOk && m.capInside && m.navInside && !m.pClamped && frameOk, m);
    if (w <= 820 && w > 760) {
      ok('820px: dock is a filmstrip inside tablet breakpoint', m.flex && m.dockScrollable, m);
    }
    await ctx.close();
  }

  /* ========================= REDUCED MOTION ========================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = [];
    await watch(page, errors);
    await page.goto(TOUR_URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await scrollToTour(page, 100);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(600);
    let st = await state(page);
    ok('reduced motion: starts paused with play icon + hint', st.pausedIcon === true && st.status === 'Đã tạm dừng · Nhấn phát để xem tiếp' && st.sectionPaused === true && st.idx === 0, st);
    const r = await page.evaluate(() => {
      const cap = document.querySelector('.tour-slide.is-active .tour-slide__caption p');
      const img = document.querySelector('.tour-slide.is-active img');
      return { capOpacity: getComputedStyle(cap).opacity, imgTransform: getComputedStyle(img).transform, imgTransition: getComputedStyle(img).transitionDuration };
    });
    ok('reduced motion: caption visible immediately, no Ken Burns zoom', r.capOpacity === '1' && r.imgTransform === 'none', r);
    await page.waitForTimeout(1300);
    st = await state(page);
    ok('reduced motion: no auto-play, progress remains 0', st.idx === 0 && st.progress === 0, st);

    await page.locator('#tourToggle').click();
    await page.waitForTimeout(250);
    st = await state(page);
    ok('reduced motion: explicit play starts rotation', st.pausedIcon === false && st.status.indexOf('Đang tự động') === 0 && st.sectionPaused === false, st);
    await page.waitForTimeout(800);
    st = await state(page);
    ok('reduced motion: progress advances after manual play', st.progress > 0.06, st.progress);
    await page.mouse.move(2, 2);
    await waitIndex(page, 1, 8000);
    st = await state(page);
    ok('reduced motion: manual play advances to slide 2', st.idx === 1 && st.current === '02', st);
    ok('reduced motion: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  await browser.close();
  console.log('\nRESULT pass=' + pass + ' fail=' + fail);
})();
