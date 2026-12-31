/* Interaction + accessibility + layout tests for the "Giới thiệu" photo-deck carousel. */
const { chromium } = require('playwright-core');
const { chromePath, waitReady } = require('./test-helpers.js');

const URL = require('./test-url.js');
let pass = 0;
let fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra === undefined ? '' : (typeof extra === 'string' ? extra : JSON.stringify(extra))); process.exitCode = 1; }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TITLES = ['Tinh thần Nhật Bản', 'Nơi hành trình bắt đầu', 'Nhà máy xanh của tương lai', 'Chính xác trong từng chuyển động', 'Một hành trình, một gia đình'];

async function watch(page, errors) {
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
}

/* Real mouse click at the element's current box (Playwright's locator.click()
   scrolls the rotated paper frame unexpectedly, which is not what a visitor's
   mouse does). */
async function realClick(page, selector, index) {
  const loc = index === undefined ? page.locator(selector) : page.locator(selector).nth(index);
  const b = await loc.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.up();
}

async function jsClick(page, selector, index) {
  await page.evaluate(([sel, i]) => {
    const el = i === undefined ? document.querySelector(sel) : document.querySelectorAll(sel)[i];
    el.click();
  }, [selector, index]);
}

async function cdpTap(client, x, y) {
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  await sleep(40);
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function state(page) {
  return page.evaluate(() => {
    const c = document.querySelector('#aboutCarousel');
    const slides = [...document.querySelectorAll('.about-slide')];
    const tabs = [...document.querySelectorAll('.about-tab')];
    const activeIdx = slides.findIndex((s) => s.classList.contains('is-active'));
    const bar = document.querySelector('.about-tab.is-active .about-tab__bar i');
    const m = bar && bar.style.transform.match(/scaleX\(([^)]+)\)/);
    return {
      idx: activeIdx,
      total: slides.length,
      current: document.querySelector('#aboutCurrent').textContent,
      paused: c.classList.contains('is-paused'),
      toggleLabel: document.querySelector('#aboutToggle').getAttribute('aria-label'),
      progress: m ? parseFloat(m[1]) : null,
      activeTabs: tabs.map((t, i) => (t.classList.contains('is-active') ? i : -1)).filter((i) => i >= 0),
      ariaCurrent: tabs.map((t, i) => (t.getAttribute('aria-current') === 'true' ? i : -1)).filter((i) => i >= 0),
      hiddenSlides: slides.map((s, i) => (s.getAttribute('aria-hidden') === 'true' ? i : -1)).filter((i) => i >= 0),
      announcer: document.querySelector('#aboutAnnouncer').textContent,
      title: slides[activeIdx] ? slides[activeIdx].querySelector('h3').textContent : '',
      leaving: slides.map((s, i) => (s.classList.contains('is-leaving') ? i : -1)).filter((i) => i >= 0),
      stageClass: document.querySelector('#aboutStage').className,
      activeInline: slides[activeIdx] ? slides[activeIdx].style.transform : '',
      dragging: document.querySelector('#aboutStage').classList.contains('is-dragging')
    };
  });
}

async function scrollToAbout(page) {
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('.about__visual');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - Math.max(70, (window.innerHeight - el.offsetHeight) / 2));
  });
}

async function waitIndex(page, idx, timeout) {
  await page.waitForFunction(
    (n) => [...document.querySelectorAll('.about-slide')].findIndex((s) => s.classList.contains('is-active')) === n,
    idx,
    { timeout: timeout || 8000 }
  );
}

async function layoutProbe(page) {
  return page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const rect = (el) => { const b = el.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
    const overlap = (a, b) => !(a.r <= b.l || a.l >= b.r || a.b <= b.t || a.t >= b.b);
    const stage = rect(q('#aboutStage'));
    const frame = rect(q('.about-carousel__frame'));
    const nav = rect(q('.about-carousel__nav'));
    const badge = rect(q('.about__badge'));
    const cap = rect(q('.about-slide.is-active .about-slide__caption'));
    const tag = rect(q('.about-slide.is-active .about-slide__tag'));
    const h3 = q('.about-slide.is-active .about-slide__caption h3');
    const p = q('.about-slide.is-active .about-slide__caption p');
    const tabs = [...document.querySelectorAll('.about-tab')].map((t) => ({ w: Math.round(t.getBoundingClientRect().width), h: Math.round(t.getBoundingClientRect().height) }));
    const btns = [...document.querySelectorAll('.about-btn')].map((b) => ({ w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) }));
    const tabBar = q('#aboutTabs');
    const vw = window.innerWidth;
    return {
      vw,
      pageOverflow: Math.max(document.documentElement.scrollWidth - window.innerWidth, document.documentElement.scrollWidth - document.documentElement.clientWidth),
      tabsOverflow: tabBar.scrollWidth - tabBar.clientWidth,
      frame, stage, nav, badge, cap, tag, tabs, btns,
      frameInView: frame.l >= -2 && frame.r <= vw + 2,
      navInStage: nav.l >= stage.l && nav.t >= stage.t && nav.r <= stage.r && nav.b <= stage.b,
      navBadgeOverlap: overlap(nav, badge),
      navTagOverlap: overlap(nav, tag),
      capInsideStage: cap.t >= stage.t - 1 && cap.b <= stage.b + 1 && cap.l >= stage.l - 1 && cap.r <= stage.r + 1,
      h3Clipped: h3.scrollHeight > h3.clientHeight + 1 || h3.scrollWidth > h3.clientWidth + 1,
      pClipped: p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1,
      pOpacity: getComputedStyle(p).opacity,
      title: h3.textContent
    };
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: chromePath() });

  /* ============================ DESKTOP ============================ */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const page = await ctx.newPage();
    const errors = [];
    await watch(page, errors);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);

    /* --- Markup, accessibility, images --- */
    let st = await state(page);
    ok('initial: 5 slides, slide 1 active, current 01, others aria-hidden', st.total === 5 && st.idx === 0 && st.current === '01' && st.hiddenSlides.join(',') === '1,2,3,4' && st.activeTabs.join(',') === '0' && st.ariaCurrent.join(',') === '0', st);
    ok('initial: autoplay armed, not paused, pause label shown', st.paused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu' && st.announcer === '', st);

    const a11y = await page.evaluate(() => {
      const c = document.querySelector('#aboutCarousel');
      const slides = [...document.querySelectorAll('.about-slide')];
      const tabs = [...document.querySelectorAll('.about-tab')];
      const imgs = [...document.querySelectorAll('.about-slide img')];
      return {
        role: c.getAttribute('role'), rd: c.getAttribute('aria-roledescription'), label: c.getAttribute('aria-label'), ti: c.getAttribute('tabindex'),
        slideRoles: slides.every((s) => s.getAttribute('role') === 'group' && s.getAttribute('aria-roledescription') === 'slide'),
        slideLabels: slides.map((s) => s.getAttribute('aria-label')),
        tabTags: tabs.every((t) => t.tagName === 'BUTTON' && t.getAttribute('type') === 'button' && t.getAttribute('aria-controls') === 'aboutStage'),
        tabLabels: tabs.map((t) => t.getAttribute('aria-label')),
        controls: ['#aboutPrev', '#aboutNext', '#aboutToggle'].every((s) => { const el = document.querySelector(s); return el && el.tagName === 'BUTTON' && el.getAttribute('aria-controls') === 'aboutStage' && el.getAttribute('aria-label'); }),
        imgs: imgs.map((i) => ({ alt: i.getAttribute('alt'), src: i.getAttribute('src'), w: i.getAttribute('width'), h: i.getAttribute('height') })),
        live: c.querySelector('#aboutAnnouncer').getAttribute('aria-live'),
        stageLive: c.querySelector('#aboutStage').getAttribute('aria-live')
      };
    });
    ok('carousel root: region + carousel roledescription + tabindex 0 + label', a11y.role === 'region' && a11y.rd === 'carousel' && a11y.ti === '0' && !!a11y.label, a11y);
    ok('slides: group + slide roledescription + "n / 5: title" labels', a11y.slideRoles && a11y.slideLabels.every((l, i) => l === (i + 1) + ' / 5: ' + TITLES[i]), a11y.slideLabels);
    ok('tabs: 5 buttons, aria-controls, numbered labels', a11y.tabTags && a11y.tabLabels.length === 5 && a11y.tabLabels.every((l) => /^Xem ảnh \d: /.test(l)), a11y.tabLabels);
    ok('prev / toggle / next buttons are labelled and control the stage', a11y.controls);
    ok('stage aria-live off, announcer aria-live polite', a11y.stageLive === 'off' && a11y.live === 'polite', a11y);
    ok('5 real photos with alt text + intrinsic size attrs + distinct sources', a11y.imgs.length === 5 && a11y.imgs.every((i) => i.alt && i.alt.length > 12 && +i.w > 800 && +i.h > 400) && new Set(a11y.imgs.map((i) => i.src)).size === 5, a11y.imgs);

    /* --- Off-screen: must not rotate until visible --- */
    const offscreen = await page.evaluate(() => {
      const b = document.querySelector('#aboutCarousel').getBoundingClientRect();
      return b.top >= window.innerHeight || b.bottom <= 0;
    });
    ok('at page top the carousel sits below the fold', offscreen === true);
    await page.waitForTimeout(1100);
    st = await state(page);
    ok('off-screen: progress stays at 0 and slide 1 stays active', st.idx === 0 && st.progress === 0, st);

    /* --- In view: autoplay starts, progress advances --- */
    await scrollToAbout(page);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(350);
    st = await state(page);
    const p1 = st.progress;
    ok('in view: not paused, pause icon/label, progress starts from 0', st.paused === false && st.idx === 0 && st.progress !== null && st.progress < 0.25, st);
    await page.waitForTimeout(800);
    st = await state(page);
    ok('in view: progress bar advances continuously', st.idx === 0 && st.progress > p1 + 0.08, { p1, p2: st.progress });

    /* --- All five lazy photos --- */
    await page.waitForFunction(() => [...document.querySelectorAll('.about-slide img')].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 8000 });
    const loaded = await page.evaluate(() => [...document.querySelectorAll('.about-slide img')].map((i) => ({ src: i.currentSrc.split('/').pop(), nw: i.naturalWidth, nh: i.naturalHeight })));
    ok('all 5 carousel photos loaded (real files, unique, >= 900px wide)', loaded.length === 5 && loaded.every((i) => i.nw >= 900) && new Set(loaded.map((i) => i.src)).size === 5, loaded);

    /* --- Autoplay advances after ~5.2s --- */
    const t0 = Date.now();
    await waitIndex(page, 1, 7000);
    const elapsed = Date.now() - t0;
    st = await state(page);
    ok('autoplay moves to slide 2', st.idx === 1 && st.current === '02' && st.activeTabs.join(',') === '1' && st.ariaCurrent.join(',') === '1' && st.hiddenSlides.join(',') === '0,2,3,4' && st.title === TITLES[1], st);
    ok('autoplay timing is close to 5.2s (remaining after probe)', elapsed > 2300 && elapsed < 6000, elapsed);
    ok('autoplay stays silent for screen readers', st.announcer === '', st.announcer);
    ok('autoplay uses the same forward leaving choreography', st.leaving.join(',') === '0' && /\bis-next\b/.test(st.stageClass), { leaving: st.leaving, stageClass: st.stageClass });

    /* Pause explicitly and let the autoplay transition settle before sampling a clean manual change. */
    await jsClick(page, '#aboutToggle');
    await page.waitForTimeout(1400);
    st = await state(page);
    ok('explicit pause via toggle: is-paused, resume label, no leaving slide left', st.paused === true && st.toggleLabel === 'Tiếp tục tự động trình chiếu' && st.idx === 1 && st.leaving.length === 0, st);

    /* --- Transition choreography sampler on a manual next --- */
    await page.evaluate(() => {
      const S = window.__aboutFx = { list: [], rec: false };
      const tick = () => {
        const active = document.querySelector('.about-slide.is-active');
        const leaving = document.querySelector('.about-slide.is-leaving');
        const h3 = active.querySelector('.about-slide__caption h3');
        const p = active.querySelector('.about-slide__caption p');
        const cs = getComputedStyle(active);
        S.list.push({
          t: Math.round(performance.now()),
          at: cs.transform,
          ao: +(+cs.opacity).toFixed(3),
          lo: leaving ? +(+getComputedStyle(leaving).opacity).toFixed(3) : null,
          lt: leaving ? getComputedStyle(leaving).transform : null,
          cap: +(+getComputedStyle(h3).opacity).toFixed(3),
          capP: +(+getComputedStyle(p).opacity).toFixed(3)
        });
        if (S.rec) requestAnimationFrame(tick);
      };
      S.start = () => { S.list = []; S.rec = true; requestAnimationFrame(tick); };
      S.stop = () => { S.rec = false; };
    });
    await page.evaluate(() => window.__aboutFx.start());
    await realClick(page, '#aboutNext');
    await page.waitForTimeout(1350);
    await page.evaluate(() => window.__aboutFx.stop());
    const fx = await page.evaluate(() => window.__aboutFx.list);
    /* Only samples from the moment the old photo starts leaving describe the transition. */
    const segStart = fx.findIndex((s) => s.lo !== null);
    const seg = segStart >= 0 ? fx.slice(segStart) : [];
    const trans = seg.map((s) => s.at);
    const leavingMids = seg.filter((s) => s.lo !== null && s.lo > 0.04 && s.lo < 0.96);
    const leavingEarly = seg.length ? seg[0] : null;
    const capLeads = seg.filter((s) => s.cap > 0.15 && s.capP < s.cap - 0.12);
    const capEnd = fx[fx.length - 1];
    ok('transition: previous slide stays visible and fades out smoothly', !!leavingEarly && leavingEarly.lo > 0.9 && leavingMids.length >= 3 && leavingMids[leavingMids.length - 1].lo < 0.7 && /matrix/.test(leavingEarly.lt || ''), { n: leavingMids.length, first: leavingEarly && leavingEarly.lo, last: leavingMids.length && leavingMids[leavingMids.length - 1].lo });
    ok('transition: incoming slide animates transform through multiple frames', seg.length > 10 && new Set(trans).size >= 4 && trans[0] !== trans[trans.length - 1] && /matrix/.test(trans[0] || ''), { frames: new Set(trans).size, first: trans[0], last: trans[trans.length - 1] });
    ok('transition: active slide finishes at identity transform, opacity 1, no leaving slide', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(trans[trans.length - 1]) && fx[fx.length - 1].ao === 1 && fx[fx.length - 1].lo === null, fx[fx.length - 1]);
    ok('transition: caption lines animate in with a stagger (h3 leads the paragraph)', capLeads.length >= 2 && capEnd.cap === 1 && capEnd.capP === 1, { leads: capLeads.slice(0, 3), end: { cap: capEnd.cap, capP: capEnd.capP } });
    await page.mouse.move(2, 2);
    await page.waitForTimeout(150);
    st = await state(page);
    ok('next button advances slide 2 -> 3 with count, tab and live announcer', st.idx === 2 && st.current === '03' && st.activeTabs.join(',') === '2' && st.announcer === 'Ảnh 3 trên 5: ' + TITLES[2] && st.leaving.length === 0, st);

    /* --- Prev / next wrap (JS clicks keep the scroll and hover state untouched) --- */
    await jsClick(page, '#aboutPrev');
    await page.waitForTimeout(150);
    st = await state(page);
    ok('prev button goes back and announces', st.idx === 1 && st.current === '02' && st.announcer === 'Ảnh 2 trên 5: ' + TITLES[1], st);
    await jsClick(page, '#aboutPrev');
    await page.waitForTimeout(120);
    await jsClick(page, '#aboutPrev');
    await page.waitForTimeout(220);
    st = await state(page);
    ok('prev from slide 1 wraps to slide 5 (reverse choreography)', st.idx === 4 && st.current === '05' && st.activeTabs.join(',') === '4' && /\bis-prev\b/.test(st.stageClass) && st.leaving.join(',') === '0', st);
    await jsClick(page, '#aboutNext');
    await page.waitForTimeout(200);
    st = await state(page);
    ok('next from slide 5 wraps to slide 1', st.idx === 0 && st.current === '01' && st.activeTabs.join(',') === '0' && /\bis-next\b/.test(st.stageClass), st);

    /* --- Tabs --- */
    await jsClick(page, '.about-tab', 3);
    await page.waitForTimeout(250);
    st = await state(page);
    ok('tab 4 jumps to slide 4 (forward) and announces', st.idx === 3 && st.current === '04' && st.ariaCurrent.join(',') === '3' && st.announcer === 'Ảnh 4 trên 5: ' + TITLES[3] && /\bis-next\b/.test(st.stageClass), st);
    await jsClick(page, '.about-tab', 1);
    await page.waitForTimeout(250);
    st = await state(page);
    ok('tab 2 jumps back to slide 2 (reverse)', st.idx === 1 && st.current === '02' && st.ariaCurrent.join(',') === '1' && st.announcer === 'Ảnh 2 trên 5: ' + TITLES[1] && /\bis-prev\b/.test(st.stageClass), st);

    /* --- Hover pause / resume --- */
    await jsClick(page, '#aboutToggle'); // resume autoplay
    await page.mouse.move(2, 2);
    await page.waitForTimeout(300);
    st = await state(page);
    ok('toggle resumes autoplay: pause label, not paused', st.paused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu', st);
    const rp1 = st.progress;
    await page.waitForTimeout(750);
    st = await state(page);
    ok('autoplay runs again after resume (progress advances)', st.progress > rp1 + 0.05 || st.progress < rp1, { rp1, now: st.progress });

    const stageBox = await page.locator('#aboutStage').boundingBox();
    const sx = stageBox.x + stageBox.width * 0.5;
    const sy = stageBox.y + stageBox.height * 0.45;
    await page.mouse.move(sx, sy);
    await page.waitForTimeout(250);
    st = await state(page);
    const hoverP = st.progress;
    const hoverIdx = st.idx;
    ok('hover: autoplay stays armed (pause icon kept), loop pauses', st.paused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu', st);
    await page.waitForTimeout(1000);
    st = await state(page);
    ok('hover: progress and slide stay frozen', st.idx === hoverIdx && Math.abs(st.progress - hoverP) < 0.004, { hoverP, now: st.progress, hoverIdx, idx: st.idx });
    await page.mouse.move(2, 2);
    await page.waitForTimeout(200);
    const hoverP2 = (await state(page)).progress;
    await page.waitForTimeout(750);
    st = await state(page);
    ok('mouse leave: resumes from the paused progress', st.idx === hoverIdx && (st.progress > hoverP2 + 0.05 || st.progress < hoverP2), { hoverP2, now: st.progress });

    /* --- Explicit pause / resume with real mouse clicks on the toggle --- */
    await realClick(page, '#aboutToggle');
    await page.waitForTimeout(250);
    st = await state(page);
    const tP = st.progress;
    ok('toggle click pauses: is-paused + resume label', st.paused === true && st.toggleLabel === 'Tiếp tục tự động trình chiếu', st);
    await page.waitForTimeout(950);
    st = await state(page);
    ok('toggle pause: progress stays frozen', Math.abs(st.progress - tP) < 0.004 && st.idx === hoverIdx, { tP, now: st.progress });
    await realClick(page, '#aboutToggle');
    await page.waitForTimeout(800);
    st = await state(page);
    ok('toggle click resumes: pause label, progress advances even with pointer on control', st.paused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu' && (st.progress > tP + 0.06 || st.progress < tP), { tP, now: st.progress });
    await page.mouse.move(2, 2);
    await page.waitForTimeout(250);

    /* --- Mouse drag --- */
    const dragStart = (await state(page)).idx;
    await page.mouse.move(sx, sy);
    await page.waitForTimeout(120);
    await page.mouse.down();
    await page.mouse.move(sx - 55, sy, { steps: 4 });
    const midDrag = await state(page);
    await page.mouse.move(sx - 165, sy, { steps: 8 });
    const midInline = (await state(page)).activeInline;
    await page.mouse.up();
    await page.waitForTimeout(400);
    st = await state(page);
    ok('drag: grabbing cursor class + rubber-band transform follow the pointer', midDrag.dragging === true && /translate3d\(-?\d/.test(midInline), { dragging: midDrag.dragging, midInline });
    ok('drag left advances exactly one slide, clears inline transform, announces', st.idx === (dragStart + 1) % 5 && st.dragging === false && st.activeInline === '' && st.announcer === 'Ảnh ' + (st.idx + 1) + ' trên 5: ' + TITLES[st.idx], { dragStart, st });
    await page.mouse.move(sx - 150, sy);
    await page.mouse.down();
    await page.mouse.move(sx + 40, sy, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(400);
    st = await state(page);
    ok('drag right goes back one slide', st.idx === dragStart && st.dragging === false && st.activeInline === '', { dragStart, st });
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(sx + 8, sy - 140, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    st = await state(page);
    ok('vertical drag does not change slide', st.idx === dragStart && st.dragging === false && st.activeInline === '', { dragStart, st });
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(sx - 12, sy, { steps: 2 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    st = await state(page);
    ok('short drag below threshold does not navigate', st.idx === dragStart && st.dragging === false && st.activeInline === '', { dragStart, st });
    await page.mouse.move(2, 2);
    await page.waitForTimeout(300);

    /* --- Keyboard: focus pauses, arrows/Home/End/Space work --- */
    const prevFocus = await page.evaluate(() => {
      const sel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      const list = [...document.querySelectorAll(sel)].filter((el) => {
        if (el.closest('[hidden], [aria-hidden="true"]')) return false;
        const cs = getComputedStyle(el);
        return cs.display !== 'none' && cs.visibility !== 'hidden';
      });
      const car = document.querySelector('#aboutCarousel');
      const prev = list[list.indexOf(car) - 1];
      if (!prev) return null;
      prev.focus({ preventScroll: true });
      return { tag: prev.tagName, id: prev.id, cls: String(prev.className) };
    });
    await page.keyboard.press('Tab');
    await page.waitForTimeout(250);
    let focusInfo = await page.evaluate(() => ({ id: document.activeElement.id, fv: document.activeElement.matches(':focus-visible') }));
    st = await state(page);
    const kP = st.progress;
    const kIdx = st.idx;
    ok('Tab lands on the carousel root (tabindex 0) and matches :focus-visible', !!prevFocus && focusInfo.id === 'aboutCarousel' && focusInfo.fv === true, { prevFocus, focusInfo });
    ok('keyboard focus keeps autoplay armed (not explicitly paused)', st.paused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu', st);
    await page.waitForTimeout(950);
    st = await state(page);
    ok('keyboard focus freezes progress', st.idx === kIdx && Math.abs(st.progress - kP) < 0.004, { kP, now: st.progress });

    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(150);
    st = await state(page);
    ok('ArrowRight advances + is-next + announcer', st.idx === (kIdx + 1) % 5 && /\bis-next\b/.test(st.stageClass) && st.announcer === 'Ảnh ' + (st.idx + 1) + ' trên 5: ' + TITLES[st.idx], st);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(150);
    st = await state(page);
    ok('ArrowLeft goes back + is-prev', st.idx === kIdx && /\bis-prev\b/.test(st.stageClass), st);
    await page.keyboard.press('Home');
    await page.waitForTimeout(150);
    st = await state(page);
    ok('Home jumps to slide 1', st.idx === 0 && st.current === '01' && st.ariaCurrent.join(',') === '0', st);
    await page.keyboard.press('End');
    await page.waitForTimeout(150);
    st = await state(page);
    ok('End jumps to slide 5', st.idx === 4 && st.current === '05' && st.ariaCurrent.join(',') === '4', st);
    await page.keyboard.press('Space');
    await page.waitForTimeout(200);
    st = await state(page);
    ok('Space on the carousel root pauses explicitly', st.paused === true && st.toggleLabel === 'Tiếp tục tự động trình chiếu', st);
    await page.keyboard.press('Space');
    await page.waitForTimeout(800);
    st = await state(page);
    ok('Space again resumes play while focus stays inside', st.paused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu' && st.progress > 0.06, st);

    await page.keyboard.press('Tab');
    focusInfo = await page.evaluate(() => ({ id: document.activeElement.id, inside: document.querySelector('#aboutCarousel').contains(document.activeElement) }));
    ok('Tab moves to prev control; armed playback continues', focusInfo.inside && focusInfo.id === 'aboutPrev', focusInfo);
    const kA = (await state(page)).progress;
    await page.waitForTimeout(700);
    st = await state(page);
    ok('progress keeps advancing after Tab to a control', st.progress > kA + 0.05 || st.progress < kA, { kA, now: st.progress });

    /* Home no longer mounts the tour; the tab-order guard lives on /gioi-thieu below. */
    await page.evaluate(() => { document.querySelector('#gioi-thieu a.link-arrow').focus({ preventScroll: true }); });
    await page.keyboard.press('Tab');
    focusInfo = await page.evaluate(() => ({ id: document.activeElement.id, inTour: !!document.activeElement.closest('.tour'), tourOnHome: !!document.getElementById('khoanh-khac') }));
    ok('home: no tour after the about link (tour lives on /gioi-thieu)', focusInfo.tourOnHome === false && focusInfo.inTour === false, focusInfo);

    /* --- Layout / image metrics desktop (re-center + pause + longest caption) --- */
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    await scrollToAbout(page);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(350);
    await jsClick(page, '.about-tab', 4);
    await page.waitForTimeout(150);
    const pausedNow = (await state(page)).paused;
    if (!pausedNow) await jsClick(page, '#aboutToggle');
    await page.waitForTimeout(1400);
    const m = await layoutProbe(page);
    ok('desktop layout (slide 5): frame/caption/nav inside stage, no overlap with badge/tag, no clipping', m.frameInView && m.capInsideStage && m.navInStage && !m.navBadgeOverlap && !m.navTagOverlap && !m.h3Clipped && !m.pClipped && +m.pOpacity === 1 && m.title === TITLES[4], m);
    ok('desktop layout: no page or tab overflow', m.pageOverflow <= 0 && m.tabsOverflow <= 0, { pageOverflow: m.pageOverflow, tabsOverflow: m.tabsOverflow });
    ok('desktop controls: tabs >= 36x34, buttons >= 34x34', m.tabs.every((t) => t.w >= 36 && t.h >= 34) && m.btns.every((b) => b.w >= 34 && b.h >= 34), { tabs: m.tabs, btns: m.btns });
    ok('desktop: no console/page/request errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ====================== MOBILE 390x844 (touch) ====================== */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errors = [];
    await watch(page, errors);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    await scrollToAbout(page);
    await page.waitForTimeout(600);
    let st = await state(page);
    const mp1 = st.progress;
    ok('mobile: autoplay starts in view, not paused', st.idx === 0 && st.paused === false && st.progress < 0.35, st);
    await page.waitForTimeout(750);
    st = await state(page);
    ok('mobile: progress advances', st.progress > mp1 + 0.07 || st.progress < mp1, { mp1, now: st.progress });

    let m = await layoutProbe(page);
    ok('mobile layout: caption fits fully inside stage, nav clear of badge/tag', m.capInsideStage && m.navInStage && !m.navBadgeOverlap && !m.navTagOverlap && !m.h3Clipped && !m.pClipped && +m.pOpacity === 1, m);
    ok('mobile layout: no page/tab overflow, frame inside viewport', m.pageOverflow <= 0 && m.tabsOverflow <= 0 && m.frameInView, { pageOverflow: m.pageOverflow, tabsOverflow: m.tabsOverflow, frame: m.frame, vw: m.vw });
    ok('mobile controls: all tabs >= 36x34 and icon buttons >= 34x34', m.tabs.every((t) => t.w >= 36 && t.h >= 34) && m.btns.every((b) => b.w >= 34 && b.h >= 34), { tabs: m.tabs, btns: m.btns });

    await waitIndex(page, 1, 8000);
    st = await state(page);
    ok('mobile: autoplay advances to slide 2', st.idx === 1 && st.current === '02' && st.activeTabs.join(',') === '1' && st.announcer === '', st);

    const client = await ctx.newCDPSession(page);
    const center = async (selector) => {
      const b = await page.locator(selector).boundingBox();
      return { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) };
    };
    let pt = await center('#aboutToggle');
    await cdpTap(client, pt.x, pt.y);
    await page.waitForTimeout(250);
    st = await state(page);
    ok('mobile: tapping play/pause pauses', st.paused === true && st.toggleLabel === 'Tiếp tục tự động trình chiếu', st);
    const tp = st.progress;
    await page.waitForTimeout(900);
    st = await state(page);
    ok('mobile: paused progress stays frozen', Math.abs(st.progress - tp) < 0.004 && st.idx === 1, { tp, now: st.progress });

    const sb = await page.locator('#aboutStage').boundingBox();
    const cx = Math.round(sb.x + sb.width * 0.5);
    const cy = Math.round(sb.y + sb.height * 0.42);
    async function swipe(fromX, toX, y, dy) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fromX, y: y, id: 1 }] });
      const steps = 10;
      for (let i = 1; i <= steps; i++) {
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: Math.round(fromX + (toX - fromX) * (i / steps)), y: Math.round(y + (dy || 0) * (i / steps)), id: 1 }]
        });
        await sleep(16);
      }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    const s0 = st.idx;
    await swipe(cx + 100, cx - 110, cy);
    await page.waitForTimeout(450);
    st = await state(page);
    ok('mobile: touch swipe left advances one slide and clears drag state', st.idx === (s0 + 1) % 5 && st.dragging === false && st.activeInline === '' && st.announcer === 'Ảnh ' + (st.idx + 1) + ' trên 5: ' + TITLES[st.idx], { s0, st });
    await swipe(cx - 110, cx + 100, cy);
    await page.waitForTimeout(450);
    st = await state(page);
    ok('mobile: touch swipe right goes back', st.idx === s0 && st.announcer === 'Ảnh ' + (s0 + 1) + ' trên 5: ' + TITLES[s0], { s0, st });
    await swipe(cx, cx + 10, cy + 60, -160);
    await page.waitForTimeout(450);
    st = await state(page);
    ok('mobile: vertical swipe does not change slide', st.idx === s0 && st.dragging === false, { s0, st });

    // Bring the carousel back into view after the vertical scroll gesture, then tap the last tab.
    await scrollToAbout(page);
    await page.waitForTimeout(400);
    const tb = await page.locator('.about-tab').nth(4).boundingBox();
    await cdpTap(client, Math.round(tb.x + tb.width / 2), Math.round(tb.y + tb.height / 2));
    await page.waitForTimeout(1400);
    st = await state(page);
    ok('mobile: tapping the last tab opens slide 5 and announces', st.idx === 4 && st.current === '05' && st.announcer === 'Ảnh 5 trên 5: ' + TITLES[4], st);
    m = await layoutProbe(page);
    ok('mobile slide 5 (longest caption): full paragraph visible, caption inside stage, no nav/tag overlap', !m.pClipped && !m.h3Clipped && m.capInsideStage && !m.navTagOverlap && +m.pOpacity === 1, m);

    pt = await center('#aboutToggle');
    await cdpTap(client, pt.x, pt.y);
    await page.waitForTimeout(750);
    st = await state(page);
    ok('mobile: tapping again resumes play and progress advances', st.paused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu' && st.progress > 0.05, st);
    ok('mobile: no console/page/request errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ====================== BREAKPOINT SWEEP ====================== */
  for (const [w, h] of [[1280, 800], [1024, 768], [920, 900], [760, 900], [600, 800], [440, 800], [375, 667], [320, 700]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    await watch(page, errors);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
    await scrollToAbout(page);
    await page.waitForTimeout(1200); // let the reveal + first caption animation settle
    let m = await layoutProbe(page);
    const baseOk = (x) => x.frameInView && x.capInsideStage && x.navInStage && !x.navBadgeOverlap && !x.navTagOverlap && !x.h3Clipped && !x.pClipped && +x.pOpacity === 1 && x.pageOverflow <= 0 && x.tabsOverflow <= 0 && x.tabs.every((t) => t.w >= 36 && t.h >= 34) && x.btns.every((b) => b.w >= 34 && b.h >= 34);
    ok(w + 'px: slide 1 layout, controls, caption, no overflow', baseOk(m), m);
    await jsClick(page, '.about-tab', 4);
    await page.waitForTimeout(1400);
    m = await layoutProbe(page);
    ok(w + 'px: slide 5 (longest caption) fits inside stage, no overlap/overflow', m.title === TITLES[4] && baseOk(m), m);
    if (errors.length) ok(w + 'px: no console/page errors', false, errors);
    await ctx.close();
  }

  /* ========================= REDUCED MOTION ========================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = [];
    await watch(page, errors);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await scrollToAbout(page);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(600);
    let st = await state(page);
    ok('reduced motion: starts explicitly paused with play label', st.paused === true && st.toggleLabel === 'Tiếp tục tự động trình chiếu' && st.idx === 0 && st.progress === 0, st);
    const rm = await page.evaluate(() => {
      const slide = document.querySelector('.about-slide.is-active');
      const img = slide.querySelector('img');
      const cs = getComputedStyle(slide);
      const ic = getComputedStyle(img);
      const cap = slide.querySelector('.about-slide__caption');
      const h3 = cap.querySelector('h3');
      const p = cap.querySelector('p');
      const name = document.querySelector('.about-tab.is-active .about-tab__name');
      const ns = getComputedStyle(document.querySelectorAll('.about-slide')[1]);
      return {
        slideTransform: cs.transform, slideFilter: cs.filter, slideTD: cs.transitionDuration, slideOp: cs.opacity,
        imgTransform: ic.transform, imgTD: ic.transitionDuration,
        h3Op: getComputedStyle(h3).opacity, h3Anim: getComputedStyle(h3).animationName, pOp: getComputedStyle(p).opacity, pAnim: getComputedStyle(p).animationName,
        nameOp: getComputedStyle(name).opacity, nameTD: getComputedStyle(name).transitionDuration,
        nextVis: ns.visibility, nextOp: ns.opacity
      };
    });
    const zeroTD = (v) => v.split(',').every((x) => parseFloat(x) < 0.01);
    ok('reduced motion: no transforms, filters, transitions, caption animations; next slide hidden', rm.slideTransform === 'none' && rm.slideFilter === 'none' && zeroTD(rm.slideTD) && rm.slideOp === '1' && rm.imgTransform === 'none' && zeroTD(rm.imgTD) && rm.h3Op === '1' && rm.h3Anim === 'none' && rm.pOp === '1' && rm.pAnim === 'none' && rm.nameOp === '1' && zeroTD(rm.nameTD) && rm.nextVis === 'hidden' && rm.nextOp === '0', rm);
    await page.waitForTimeout(1300);
    st = await state(page);
    ok('reduced motion: no auto-play and progress stays at 0', st.idx === 0 && st.progress === 0 && st.paused === true, st);
    await jsClick(page, '#aboutNext');
    await page.waitForTimeout(60);
    st = await state(page);
    const rmAfter = await page.evaluate(() => {
      const s = document.querySelector('.about-slide.is-active');
      return { tr: getComputedStyle(s).transform, op: getComputedStyle(s).opacity, h3: getComputedStyle(s.querySelector('h3')).opacity, leaving: document.querySelectorAll('.about-slide.is-leaving').length };
    });
    ok('reduced motion: next changes slide instantly without transition classes', st.idx === 1 && st.leaving.length === 0 && rmAfter.tr === 'none' && rmAfter.op === '1' && rmAfter.h3 === '1', { st, rmAfter });
    await jsClick(page, '.about-tab', 3);
    await page.waitForTimeout(50);
    st = await state(page);
    ok('reduced motion: tab jump is instant + announced', st.idx === 3 && st.leaving.length === 0 && st.announcer === 'Ảnh 4 trên 5: ' + TITLES[3], st);
    await jsClick(page, '#aboutToggle');
    await page.waitForTimeout(200);
    st = await state(page);
    ok('reduced motion: explicit play starts rotation', st.paused === false && st.toggleLabel === 'Tạm dừng tự động trình chiếu', st);
    await page.waitForTimeout(750);
    st = await state(page);
    ok('reduced motion: progress advances after manual play', st.progress > 0.06, st.progress);
    await waitIndex(page, 4, 8000);
    st = await state(page);
    ok('reduced motion: manual play advances to the next slide', st.idx === 4 && st.current === '05', st);
    ok('reduced motion: no console/page/request errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ====================== STANDALONE /gioi-thieu ====================== */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    await watch(page, errors);
    const resp = await page.goto(URL + 'gioi-thieu', { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const dom = await page.evaluate(() => ({
      slides: document.querySelectorAll('.about-slide').length,
      tourSlides: document.querySelectorAll('.tour-slide').length,
      hasSection: !!document.querySelector('#gioi-thieu #aboutCarousel'),
      h1: document.querySelectorAll('h1').length
    }));
    ok('standalone /gioi-thieu: page served, carousel in section, 5 slides, tour carousel still 6', !!(resp && resp.ok()) && dom.hasSection && dom.slides === 5 && dom.tourSlides === 6 && dom.h1 === 1, dom);
    await scrollToAbout(page);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(350);
    let st = await state(page);
    const sp1 = st.progress;
    await page.waitForTimeout(800);
    st = await state(page);
    ok('standalone /gioi-thieu: autoplay runs on the separate page', st.paused === false && (st.progress > sp1 + 0.07 || st.progress < sp1) && st.idx === 0, { sp1, now: st.progress });
    /* Tab order: after the About link come the standalone About-topic tabs, then the tour carousel. */
    await page.evaluate(() => { document.querySelector('#gioi-thieu a.link-arrow').focus({ preventScroll: true }); });
    const tabSeq = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      tabSeq.push(await page.evaluate(() => ({ id: document.activeElement.id, cls: String(document.activeElement.className || '').split(' ')[0] })));
    }
    ok('standalone /gioi-thieu: Tab after About link goes through About-topic tabs then reaches #ojitexCarousel', tabSeq.slice(0, 5).every((x) => x.cls === 'about-topic__tab') && tabSeq[5].id === 'ojitexCarousel', tabSeq);
    ok('standalone /gioi-thieu: no console/page/request errors', errors.length === 0, errors);
    await ctx.close();
  }

  await browser.close();
  console.log('\nRESULT pass=' + pass + ' fail=' + fail);
  process.exit(fail ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(1); });
