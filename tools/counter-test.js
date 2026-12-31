/* Counter QA: smooth odometer statistics (desktop, replay, mobile, reduced motion). */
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
const EXPECT_TEXT = ['25', '7', '270', '150'];
/* wheels in DOM order: 25 (tens, ones), 7 (ones + 1 spin), 270 (h, t, o), 150 (h, t, o) */
const EXPECT_TRAVEL = [2, 15, 17, 2, 17, 20, 1, 15, 20];
const COUNTER_OFFSETS = [0, 2, 3, 6, 9];

function watch(page, errors) {
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
}

/* Runs from the very first frame and samples the wheels every animation frame. */
function installCounterSampler(page) {
  return page.addInitScript(() => {
    const S = window.__cnt = { list: [], rec: true };
    const parseWheel = (w) => {
      const m = (w.style.transform || '').match(/translate3d\(\s*0(?:px)?\s*,\s*(-?[\d.]+)em/);
      let p = m ? (-parseFloat(m[1])) % 10 : 0;
      if (p < 0) p += 10;
      const bm = (w.style.filter || '').match(/blur\(([\d.]+)px\)/);
      return { p, b: bm ? parseFloat(bm[1]) : 0 };
    };
    const tick = () => {
      if (S.rec) {
        const stats = document.querySelector('.stats');
        const els = Array.from(document.querySelectorAll('[data-count]'));
        if (stats && els.length === 4) {
          const wheels = Array.from(document.querySelectorAll('.odo__wheel'));
          S.list.push({
            t: performance.now(),
            odo: els.map((e) => e.classList.contains('is-odometer')),
            aria: els.map((e) => e.getAttribute('aria-label')),
            text: els.map((e) => e.textContent),
            ow: els.map((e) => e.offsetWidth),
            oh: els.map((e) => e.offsetHeight),
            sufLeft: Array.from(document.querySelectorAll('.stat__suffix')).map((s) => +s.getBoundingClientRect().left.toFixed(2)),
            numH: Array.from(document.querySelectorAll('.stat__num')).map((s) => s.offsetHeight),
            statsOp: +(+getComputedStyle(stats).opacity).toFixed(3),
            wheelCount: wheels.length,
            wheels: wheels.map(parseWheel)
          });
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    S.reset = () => { S.list = []; };
  });
}

function analyze(samples) {
  const active = samples.filter((s) => s.wheelCount > 0);
  const final = samples[samples.length - 1];
  const wheelCount = active.length ? active[0].wheelCount : 0;
  const cum = new Array(wheelCount).fill(0);
  const prev = new Array(wheelCount).fill(null);
  const startT = new Array(wheelCount).fill(null);
  const anomalies = [];
  const blurVals = [];
  const keys = new Set();
  let changed = 0;
  let started = false;
  let firstMoveIdx = -1;
  let preRollFrames = 0;
  let blurFrames = 0;
  let wrongAria = 0;
  active.forEach((s, idx) => {
    if (s.wheels.length !== wheelCount) anomalies.push({ type: 'wheel-count', idx, n: s.wheels.length });
    if (s.aria.join(',') !== EXPECT_TEXT.join(',')) wrongAria++;
    let frameChanged = false;
    if (!started && s.wheels.length && s.wheels.every((w) => w.p === 0)) preRollFrames++;
    for (let i = 0; i < wheelCount; i++) {
      const w = s.wheels[i];
      if (!w) continue;
      if (prev[i] !== null) {
        let d = w.p - prev[i];
        if (d < -5) d += 10;
        if (d < -0.02) anomalies.push({ type: 'backwards', i, d: +d.toFixed(4), idx });
        if (d > 0.0002) {
          if (!started) { started = true; firstMoveIdx = idx; }
          cum[i] += d;
          frameChanged = true;
          if (startT[i] === null) startT[i] = s.t;
        }
      }
      prev[i] = w.p;
      if (w.b > 0) blurVals.push(w.b);
    }
    if (s.wheels.some((w) => w.b > 0)) blurFrames++;
    keys.add(s.wheels.map((w) => w.p.toFixed(4)).join('|'));
    if (started && frameChanged) changed++;
  });
  const afterStart = firstMoveIdx >= 0 ? active.length - firstMoveIdx : 0;
  const lastActive = active[active.length - 1] || null;
  const endSample = lastActive ? samples.slice(samples.indexOf(lastActive) + 1).find((s) => s.wheelCount === 0) || null : null;
  const validStarts = startT.filter((v) => v !== null);
  const firstStart = validStarts.length ? Math.min.apply(null, validStarts) : null;
  /* Frames after the reveal transform has finished (opacity 1): layout must be rock steady. */
  const steady = active.filter((s) => s.statsOp >= 0.999);
  const steadyLast = steady[steady.length - 1] || null;
  return {
    active, wheelCount, preRollFrames, distinct: keys.size, changedFrames: changed, afterStart,
    travel: cum, startT, firstStart, endT: endSample ? endSample.t : null,
    duration: endSample && firstStart !== null ? endSample.t - firstStart : null,
    maxBlur: blurVals.length ? Math.max.apply(null, blurVals) : 0,
    blurFrames, blurDistinct: new Set(blurVals.map((b) => b.toFixed(2))).size,
    lastBlur: lastActive ? lastActive.wheels.map((w) => w.b) : null,
    anomalies, wrongAria, steady, steadyLast, lastActive, final
  };
}

function travelOk(travel) {
  return travel.length === EXPECT_TRAVEL.length && travel.every((v, i) => Math.abs(v - EXPECT_TRAVEL[i]) <= 0.08);
}

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });

  /* ======================= DESKTOP 1440x960 ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);
    await installCounterSampler(page);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.waitForFunction(() => {
      const els = document.querySelectorAll('[data-count]');
      return els.length === 4 && [...els].every((e) => !e.classList.contains('is-odometer') && /^\d+$/.test(e.textContent));
    }, null, { timeout: 8000 });
    await sleep(160);
    const run1 = await page.evaluate(() => window.__cnt.list.slice());
    const a1 = analyze(run1);

    ok('desktop: starts as zeroed odometers (pre-roll frames) before spinning', a1.preRollFrames >= 2 && a1.active.length > 0, { preRollFrames: a1.preRollFrames, active: a1.active.length });
    ok('desktop: 9 wheels, all aria-labels expose the real targets while spinning', a1.wheelCount === 9 && a1.wrongAria === 0, { wheelCount: a1.wheelCount, wrongAria: a1.wrongAria });
    ok('desktop: all wheels travel the expected distances (extra turns on low places)', travelOk(a1.travel), a1.travel.map((v) => +v.toFixed(2)));
    ok('desktop: spin is long and frame-continuous (no jumps backwards)', a1.active.length >= 85 && a1.distinct >= 65 && a1.anomalies.length === 0, { frames: a1.active.length, distinct: a1.distinct, anomalies: a1.anomalies.slice(0, 3) });
    ok('desktop: nearly every frame changes a wheel (smooth, not stepped)', a1.afterStart > 60 && a1.changedFrames / a1.afterStart >= 0.88, { changed: a1.changedFrames, afterStart: a1.afterStart });
    ok('desktop: total run ~2.2s (1.9s + 3x95ms stagger)', a1.duration > 1900 && a1.duration < 2650, { duration: Math.round(a1.duration) });

    const starts = [0, 1, 2, 3].map((c) => Math.min.apply(null, a1.startT.slice(COUNTER_OFFSETS[c], COUNTER_OFFSETS[c + 1]).filter((v) => v !== null)));
    const gaps = [starts[1] - starts[0], starts[2] - starts[1], starts[3] - starts[2]];
    const staggerSpread = starts[3] - starts[0];
    /* rAF quantises 95ms steps to 5-6 frames and a janky frame can bunch two starts together, so assert order + total spread. */
    ok('desktop: each stat starts in turn (3 x 95ms sequential stagger)', gaps.every((g) => g >= -2) && staggerSpread >= 150 && staggerSpread <= 470, { gaps: gaps.map((g) => Math.round(g)), spread: Math.round(staggerSpread) });

    ok('desktop: speed blur appears while wheels spin and fades out at rest', a1.blurFrames >= 18 && a1.blurDistinct >= 6 && a1.maxBlur > 1.5 && a1.maxBlur <= 3.001 && a1.lastBlur && a1.lastBlur.every((b) => b === 0), { blurFrames: a1.blurFrames, distinct: a1.blurDistinct, max: +a1.maxBlur.toFixed(2), last: a1.lastBlur });

    /* layout lock: suffix "+" must not jump around while the digits roll */
    const steadyLefts = [0, 1].map((j) => a1.steady.map((s) => s.sufLeft[j]));
    const spread = steadyLefts.map((arr) => Math.max.apply(null, arr) - Math.min.apply(null, arr));
    const finalLefts = a1.final.sufLeft;
    const settleShift = [0, 1].map((j) => Math.abs(finalLefts[j] - steadyLefts[j][steadyLefts[j].length - 1]));
    ok('desktop: "+" suffix stays fixed during the whole roll', spread.every((v) => v <= 0.11) && a1.steady.length > 20, { spread });
    ok('desktop: handing over to final text nudges "+" by <1px', settleShift.every((v) => v <= 1.2), { settleShift, finalLefts });
    const owSpread = [0, 1, 2, 3].map((c) => { const arr = a1.steady.map((s) => s.ow[c]); return Math.max.apply(null, arr) - Math.min.apply(null, arr); });
    ok('desktop: count spans keep constant width for all digits', owSpread.every((v) => v === 0), { owSpread, ow: a1.steadyLast && a1.steadyLast.ow, finalOw: a1.final.ow });
    ok('desktop: line height unchanged (no vertical reflow)', a1.steady.every((s) => s.numH.join(',') === a1.final.numH.join(',')) && a1.steadyLast.oh.join(',') === a1.final.oh.join(','), { numH: a1.final.numH, oh: a1.final.oh });

    const finalState = await page.evaluate(() => ({
      texts: [...document.querySelectorAll('[data-count]')].map((e) => e.textContent),
      aria: [...document.querySelectorAll('[data-count]')].map((e) => e.getAttribute('aria-label')),
      odoClass: document.querySelectorAll('.is-odometer').length,
      wheels: document.querySelectorAll('.odo__wheel, .odo__col, .odo__clip').length,
      statsOp: getComputedStyle(document.querySelector('.stats')).opacity
    }));
    ok('desktop: settles on plain 25 / 7 / 270 / 150 with no leftovers', finalState.texts.join(',') === EXPECT_TEXT.join(',') && finalState.aria.every((v) => v === null) && finalState.odoClass === 0 && finalState.wheels === 0 && finalState.statsOp === '1', finalState);

    /* ---------- Replay: back-to-top -> hero focus-in + odometer reruns ---------- */
    await page.evaluate(() => {
      const r = document.documentElement;
      const prev = r.style.scrollBehavior;
      r.style.scrollBehavior = 'auto';
      document.querySelector('#tin-tuc').scrollIntoView({ block: 'start' });
      r.style.scrollBehavior = prev;
    });
    await sleep(900);
    await page.evaluate(() => window.__cnt.reset());
    await page.locator('#backToTop').click();
    await page.waitForFunction(() => window.scrollY === 0 && document.querySelectorAll('.odo__wheel').length === 9, null, { timeout: 4500 }).catch(() => {});
    let replayLive = await page.evaluate(() => ({
      odo: document.querySelectorAll('[data-count].is-odometer').length,
      wheels: document.querySelectorAll('.odo__wheel').length,
      aria: [...document.querySelectorAll('[data-count]')].map((e) => e.getAttribute('aria-label')),
      focusing: document.querySelectorAll('#trang-chu .is-focusing').length,
      y: Math.round(window.scrollY)
    }));
    ok('replay: arriving back at top restarts the odometer together with hero focus', replayLive.y === 0 && replayLive.odo === 4 && replayLive.wheels === 9 && replayLive.aria.join(',') === EXPECT_TEXT.join(',') && replayLive.focusing >= 6, replayLive);
    await page.waitForFunction(() => {
      const els = document.querySelectorAll('[data-count]');
      return els.length === 4 && [...els].every((e) => !e.classList.contains('is-odometer') && /^\d+$/.test(e.textContent));
    }, null, { timeout: 6000 });
    await sleep(150);
    const run2 = await page.evaluate(() => window.__cnt.list.slice());
    const a2 = analyze(run2);
    ok('replay: second run rolls smoothly from zero to the same values', travelOk(a2.travel) && a2.active.length >= 80 && a2.anomalies.length === 0 && a2.wrongAria === 0, { frames: a2.active.length, travel: a2.travel.map((v) => +v.toFixed(2)), anomalies: a2.anomalies.slice(0, 2) });
    ok('replay: second run is fully staggered and ends on plain values', a2.duration > 1900 && a2.duration < 2700 && a2.final.text.join(',') === EXPECT_TEXT.join(',') && a2.final.odo.every((v) => !v) && a2.final.aria.every((v) => v === null), { duration: a2.duration && Math.round(a2.duration) });

    /* ---------- Replay via brand link (Về trang chủ) ---------- */
    await page.evaluate(() => {
      const r = document.documentElement;
      const prev = r.style.scrollBehavior;
      r.style.scrollBehavior = 'auto';
      window.scrollTo(0, 4200);
      r.style.scrollBehavior = prev;
    });
    await sleep(500);
    await page.locator('.site-header .brand').click();
    await page.waitForFunction(() => window.scrollY === 0 && document.querySelectorAll('.odo__wheel').length === 9 && document.querySelectorAll('#trang-chu .is-focusing').length > 0, null, { timeout: 4500 }).catch(() => {});
    const brandLive = await page.evaluate(() => ({
      wheels: document.querySelectorAll('.odo__wheel').length,
      aria: [...document.querySelectorAll('[data-count]')].map((e) => e.getAttribute('aria-label')),
      focusing: document.querySelectorAll('#trang-chu .is-focusing').length
    }));
    ok('brand link: also replays the odometer', brandLive.wheels === 9 && brandLive.aria.join(',') === EXPECT_TEXT.join(',') && brandLive.focusing > 0, brandLive);
    await page.waitForFunction(() => {
      const els = document.querySelectorAll('[data-count]');
      return els.length === 4 && [...els].every((e) => !e.classList.contains('is-odometer') && /^\d+$/.test(e.textContent));
    }, null, { timeout: 6000 });
    ok('brand replay finishes with plain values', await page.evaluate(() => [...document.querySelectorAll('[data-count]')].map((e) => e.textContent).join(',') === '25,7,270,150' && document.querySelectorAll('.odo__wheel').length === 0));

    ok('desktop: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ======================= MOBILE 390x844 ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);
    await installCounterSampler(page);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await sleep(900);
    const pre = await page.evaluate(() => {
      const stats = document.querySelector('.stats');
      const els = [...document.querySelectorAll('[data-count]')];
      return {
        statsTop: Math.round(stats.getBoundingClientRect().top),
        innerH: window.innerHeight,
        odo: els.map((e) => e.classList.contains('is-odometer')),
        aria: els.map((e) => e.getAttribute('aria-label')),
        hiddenCols: document.querySelectorAll('.odo__col[aria-hidden="true"]').length,
        wheels: document.querySelectorAll('.odo__wheel').length,
        moved: window.__cnt.list.filter((s) => s.wheels.some((w) => w.p > 0.001)).length,
        scrollY: Math.round(window.scrollY)
      };
    });
    ok('mobile: stats below the fold stay as zeroed odometers until scrolled to', pre.statsTop > pre.innerH && pre.scrollY === 0 && pre.odo.every(Boolean) && pre.wheels === 9 && pre.hiddenCols === 9 && pre.moved === 0 && pre.aria.join(',') === EXPECT_TEXT.join(','), pre);

    await page.evaluate(() => {
      const r = document.documentElement;
      const prev = r.style.scrollBehavior;
      r.style.scrollBehavior = 'auto';
      const s = document.querySelector('.stats');
      window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - 96);
      r.style.scrollBehavior = prev;
    });
    await page.waitForFunction(() => {
      const els = document.querySelectorAll('[data-count]');
      return els.length === 4 && [...els].every((e) => !e.classList.contains('is-odometer') && /^\d+$/.test(e.textContent));
    }, null, { timeout: 7000 });
    await sleep(150);
    const mrun = await page.evaluate(() => window.__cnt.list.slice());
    const ma = analyze(mrun);
    ok('mobile: odometer rolls smoothly with the same travel', travelOk(ma.travel) && ma.active.length >= 85 && ma.distinct >= 65 && ma.anomalies.length === 0, { frames: ma.active.length, distinct: ma.distinct, travel: ma.travel.map((v) => +v.toFixed(2)) });
    ok('mobile: stagger + speed blur + clean landing', ma.blurFrames >= 15 && ma.maxBlur > 1.2 && ma.duration > 1900 && ma.duration < 2700 && ma.final.text.join(',') === EXPECT_TEXT.join(',') && ma.final.aria.every((v) => v === null), { duration: ma.duration && Math.round(ma.duration), blurFrames: ma.blurFrames });
    ok('mobile: suffix steady mid-roll, no horizontal overflow after landing', (() => {
      const arr = ma.steady.map((s) => s.sufLeft[0]);
      const spread = arr.length ? Math.max.apply(null, arr) - Math.min.apply(null, arr) : 99;
      return spread <= 0.11 && Math.abs(ma.final.sufLeft[0] - arr[arr.length - 1]) <= 1.2;
    })() && await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth === 0 && Math.round(document.querySelector('.stats').getBoundingClientRect().top) > 60), { finalLefts: ma.final.sufLeft });
    ok('mobile: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  /* ======================= REDUCED MOTION ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);
    await installCounterSampler(page);
    await page.goto(URL, { waitUntil: 'load' });
    await waitReady(page);
    await page.evaluate(() => document.fonts.ready);
    await sleep(700);
    const st = await page.evaluate(() => {
      const els = [...document.querySelectorAll('[data-count]')];
      return {
        texts: els.map((e) => e.textContent),
        odo: document.querySelectorAll('.is-odometer, .odo__wheel').length,
        aria: els.map((e) => e.getAttribute('aria-label')),
        activeFrames: window.__cnt.list.filter((s) => s.wheelCount > 0).length,
        statsOp: getComputedStyle(document.querySelector('.stats')).opacity,
        statsFilter: getComputedStyle(document.querySelector('.stats')).filter
      };
    });
    ok('reduced motion: plain final numbers immediately, no odometer ever built', st.texts.join(',') === EXPECT_TEXT.join(',') && st.odo === 0 && st.aria.every((v) => v === null) && st.activeFrames === 0 && st.statsOp === '1' && st.statsFilter === 'none', st);
    await page.evaluate(() => {
      const r = document.documentElement;
      const prev = r.style.scrollBehavior;
      r.style.scrollBehavior = 'auto';
      window.scrollTo(0, 3200);
      r.style.scrollBehavior = prev;
    });
    await sleep(300);
    await page.locator('#backToTop').click();
    await sleep(250);
    const st2 = await page.evaluate(() => ({
      texts: [...document.querySelectorAll('[data-count]')].map((e) => e.textContent).join(','),
      odo: document.querySelectorAll('.is-odometer, .odo__wheel').length,
      activeFrames: window.__cnt.list.filter((s) => s.wheelCount > 0).length,
      y: Math.round(window.scrollY)
    }));
    ok('reduced motion: return to top keeps plain numbers (no replay animation)', st2.texts === EXPECT_TEXT.join(',') && st2.odo === 0 && st2.activeFrames === 0 && st2.y === 0, st2);
    ok('reduced motion: no console/page errors', errors.length === 0, errors);
    await ctx.close();
  }

  await browser.close();
  console.log('\nCOUNTER RESULT pass=' + pass + ' fail=' + fail);
})();
