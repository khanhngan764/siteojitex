/* Scroll FX QA: scroll-linked parallax, decorative stroke draw-ins and
   per-section accent entrances (features/scrollFx.js + scroll-fx.css),
   plus reduced-motion and mobile guarantees. */
const { chromium } = require('playwright-core');
const { chromePath, waitReady } = require('./test-helpers.js');
const URL = require('./test-url.js');
const BASE = URL.replace(/\/$/, '');

let pass = 0;
let fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else {
    fail++;
    process.exitCode = 1;
    console.log('FAIL', name, extra === undefined ? '' : (typeof extra === 'string' ? extra : JSON.stringify(extra)));
  }
}

function watch(page, errors) {
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
}

/* ---------- matrix / value helpers ---------- */
function mat(t) {
  if (!t || t === 'none') return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  let m = String(t).match(/^matrix\(([^)]+)\)$/);
  if (m) {
    const [a, b, c, d, e, f] = m[1].split(',').map(Number);
    return { a, b, c, d, e, f };
  }
  m = String(t).match(/^matrix3d\(([^)]+)\)$/);
  if (m) {
    const v = m[1].split(',').map(Number);
    return { a: v[0], b: v[1], c: v[4], d: v[5], e: v[12], f: v[13] };
  }
  return null;
}
const scaleOf = (t) => { const m = mat(t); return m ? Math.hypot(m.a, m.b) : 1; };
const tyOf = (t) => { const m = mat(t); return m ? m.f : 0; };
const txOf = (t) => { const m = mat(t); return m ? m.e : 0; };

const num = (v) => { const m = String(v).match(/-?\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : NaN; };
const same = (a, b, tol = 1.5) => Math.abs(a - b) <= tol;

/* ---------- page-side sampler ---------- */
async function installSampler(page, targets) {
  await page.evaluate((ts) => {
    const S = window.__fxS = { list: [], rec: false };
    const read = (t) => {
      const el = document.querySelector(t.sel);
      if (!el) return null;
      const cs = t.pseudo ? getComputedStyle(el, t.pseudo) : getComputedStyle(el);
      const out = {};
      for (const p of t.props) out[p] = cs.getPropertyValue(p);
      return out;
    };
    const tick = () => {
      const snap = {
        t: Math.round(performance.now()),
        y: Math.round(window.scrollY),
        ov: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        items: {}
      };
      ts.forEach((t) => { snap.items[t.key] = read(t); });
      S.list.push(snap);
      if (S.rec) requestAnimationFrame(tick);
    };
    window.__fxStart = () => { S.list = []; S.rec = true; requestAnimationFrame(tick); };
    window.__fxStop = () => { S.rec = false; return S.list; };
  }, targets);
}
const startSample = (page) => page.evaluate(() => window.__fxStart());
const stopSample = (page) => page.evaluate(() => window.__fxStop());

/* Records rAF frames from the very first paint (before React mounts) so the
   above-the-fold stroke draw-ins can be observed from their hidden state. */
async function installEarlySampler(page, targets) {
  await page.addInitScript((ts) => {
    const S = { list: [], rec: true };
    const read = (t) => {
      const el = document.querySelector(t.sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      const out = {};
      for (const p of t.props) out[p] = cs.getPropertyValue(p);
      return out;
    };
    const tick = () => {
      const snap = { t: Math.round(performance.now()), items: {} };
      ts.forEach((t) => { snap.items[t.key] = read(t); });
      S.list.push(snap);
      if (S.rec) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.__fxStop = () => { S.rec = false; return S.list; };
  }, targets);
}

async function scrollInstant(page, sel, block = 'start') {
  await page.evaluate(([s, b]) => {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const el = document.querySelector(s);
    if (el) el.scrollIntoView({ block: b });
    root.style.scrollBehavior = prev;
  }, [sel, block]);
}

async function scrollWindowInstant(page, y) {
  await page.evaluate((top) => {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = prev;
  }, y);
}

async function sampleScroll(page, sel, targets, ms, block = 'start') {
  await installSampler(page, targets);
  await startSample(page);
  await scrollInstant(page, sel, block);
  await page.waitForTimeout(ms);
  return stopSample(page);
}

/* ---------- sample readers ---------- */
const itemAt = (samples, key, i) => (samples[i] && samples[i].items ? samples[i].items[key] : null);
const propOf = (samples, key, prop, mapFn) => samples.map((s) => {
  const it = s && s.items ? s.items[key] : null;
  return it && it[prop] != null ? (mapFn ? mapFn(it[prop]) : it[prop]) : null;
});
const numProp = (samples, key, prop) => propOf(samples, key, prop, num);
const lastOf = (arr) => arr.length ? arr[arr.length - 1] : null;
const countMid = (nums, lo, hi) => nums.filter((v) => Number.isFinite(v) && v > lo && v < hi).length;
const anyTransform = (samples, key) => propOf(samples, key, 'transform').some((t) => t && t !== 'none');
const anyOpacityBelow = (samples, key, lim = 0.95) => propOf(samples, key, 'opacity', num).some((v) => Number.isFinite(v) && v < lim);

function runSectionChecks(label, samples, expect) {
  ok(`scroll fx ${label}: no layout overflow while animating`, samples.every((s) => s.ov <= 0), samples.map((s) => s.ov).slice(0, 6));
  if (expect.stroke) {
    const d = numProp(samples, expect.stroke, 'stroke-dashoffset');
    ok(`scroll fx ${label}: decorative stroke draws from hidden to visible`, Math.max(...d.filter(Number.isFinite)) >= 0.9 && countMid(d, 0.04, 0.96) >= 8 && lastOf(d) <= 0.04, { max: Math.max(...d.filter(Number.isFinite)), mid: countMid(d, 0.04, 0.96), last: lastOf(d) });
  }
  if (expect.bg) {
    const b = numProp(samples, expect.bg, 'background-size');
    ok(`scroll fx ${label}: italic highlight sweeps to 100%`, countMid(b, 3, 98) >= 3 && lastOf(b) === 100, { mid: countMid(b, 3, 98), last: lastOf(b) });
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: chromePath() });

  /* ======================= DESKTOP 1440x960 ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);

    /* ---------- 1. Boot + hero stroke draw-ins (sampled from first paint) ---------- */
    const heroTargets = [
      { key: 'swash', sel: '.mark-swash path', props: ['stroke-dashoffset', 'stroke-dasharray'] },
      { key: 'wave', sel: '.hero__waves path', props: ['stroke-dashoffset'] },
      { key: 'statsDeco', sel: '.stats__deco path', props: ['stroke-dashoffset'] },
      { key: 'heroP', sel: '#trang-chu', props: ['--fx-p'] }
    ];
    await installEarlySampler(page, heroTargets);
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await waitReady(page);
    await page.waitForTimeout(1800);
    const heroS = await stopSample(page);

    const swash = numProp(heroS, 'swash', 'stroke-dashoffset');
    const hwave = numProp(heroS, 'wave', 'stroke-dashoffset');
    ok('scroll fx hero: underline swash draws in (hidden -> full stroke)', Math.max(...swash.filter(Number.isFinite)) >= 0.85 && countMid(swash, 0.04, 0.96) >= 6 && lastOf(swash) <= 0.03, { max: Math.max(...swash.filter(Number.isFinite)), mid: countMid(swash, 0.04, 0.96), last: lastOf(swash) });
    ok('scroll fx hero: background wave lines draw in one after another', Math.max(...hwave.filter(Number.isFinite)) >= 0.85 && countMid(hwave, 0.04, 0.96) >= 6 && lastOf(hwave) <= 0.03, { max: Math.max(...hwave.filter(Number.isFinite)), mid: countMid(hwave, 0.04, 0.96), last: lastOf(hwave) });
    ok('scroll fx hero: hero --fx-p travel value published', itemAt(heroS, 'heroP', heroS.length - 1)['--fx-p'] !== '', itemAt(heroS, 'heroP', heroS.length - 1));

    const boot = await page.evaluate(() => {
      const inview = [...document.querySelectorAll('main section[id].is-inview, footer.footer.is-inview')].map((e) => e.id || 'footer');
      const paths = [...document.querySelectorAll('.fx-stroke path')];
      return {
        fxOn: document.documentElement.classList.contains('fx-on'),
        strokes: document.querySelectorAll('.fx-stroke').length,
        pathCount: paths.length,
        allNormalised: paths.length >= 30 && paths.every((p) => p.getAttribute('pathLength') === '1'),
        inview,
        aboutDash: getComputedStyle(document.querySelector('.about__corr path')).strokeDashoffset,
        aboutBg: getComputedStyle(document.querySelector('#gioi-thieu .section-title em')).backgroundSize,
        solDash: getComputedStyle(document.querySelector('.solutions__corr path')).strokeDashoffset,
        solGalleryOp: getComputedStyle(document.querySelector('#giai-phap .sol-gallery')).opacity,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });
    ok('scroll fx boot: html.fx-on + 8 decorative SVGs normalised with pathLength=1 (incl. solutions)', boot.fxOn && boot.strokes === 8 && boot.allNormalised, boot);
    ok('scroll fx boot: only on-screen hero is in view; below-fold sections wait for scroll', boot.inview.join(',') === 'trang-chu', boot.inview);
    ok('scroll fx boot: about decor still hidden/before-state until scrolled to', num(boot.aboutDash) >= 0.9 && boot.aboutBg.startsWith('0%'), { dash: boot.aboutDash, bg: boot.aboutBg });
    ok('scroll fx boot: solutions corrugation hidden + gallery behind the lazy veil until scrolled to', num(boot.solDash) >= 0.9 && boot.solGalleryOp === '0', { dash: boot.solDash, gallery: boot.solGalleryOp });
    ok('scroll fx boot: no page overflow after hero draw-in', boot.overflow === 0, boot.overflow);

    /* ---------- 2. About — kicker pop, title sweep, pillars, values, stroke, ring parallax ---------- */
    const aboutTargets = [
      { key: 'em', sel: '#gioi-thieu .section-title em', props: ['background-size'] },
      { key: 'corr', sel: '#gioi-thieu .about__corr path', props: ['stroke-dashoffset'] },
      { key: 'knum', sel: '#gioi-thieu .kicker__num', props: ['transform', 'opacity'] },
      { key: 'pillar', sel: '#gioi-thieu .pillar__num', props: ['transform'] },
      { key: 'ring', sel: '#gioi-thieu .about__ring', props: ['transform'] },
      { key: 'p', sel: '#gioi-thieu', props: ['--fx-p'] }
    ];
    const aboutS = await sampleScroll(page, '#gioi-thieu', aboutTargets, 2800);
    runSectionChecks('about', aboutS, { stroke: 'corr', bg: 'em' });
    const aboutEnd = await page.evaluate(() => ({
      inview: document.querySelector('#gioi-thieu').classList.contains('is-inview'),
      lazy: document.querySelector('#gioi-thieu').classList.contains('is-lazy-loaded'),
      pillars: [...document.querySelectorAll('#gioi-thieu .pillar')].every((p) => p.classList.contains('is-revealed'))
    }));
    ok('scroll fx about: section enters view + lazy loading settles + pillars revealed', aboutEnd.inview && aboutEnd.lazy && aboutEnd.pillars, aboutEnd);
    ok('scroll fx about: kicker badge pops (scale > 1 overshoot) and settles to none/1', anyTransform(aboutS, 'knum') && Math.max(...propOf(aboutS, 'knum', 'transform', scaleOf)) > 1.01 && lastOf(propOf(aboutS, 'knum', 'transform')) === 'none' && lastOf(propOf(aboutS, 'knum', 'opacity')) === '1', { maxScale: Math.max(...propOf(aboutS, 'knum', 'transform', scaleOf)), lastT: lastOf(propOf(aboutS, 'knum', 'transform')), lastOp: lastOf(propOf(aboutS, 'knum', 'opacity')) });
    ok('scroll fx about: pillar numbers pop in and settle', anyTransform(aboutS, 'pillar') && lastOf(propOf(aboutS, 'pillar', 'transform')) === 'none', { last: lastOf(propOf(aboutS, 'pillar', 'transform')) });
    {
      const p = parseFloat(lastOf(propOf(aboutS, 'p', '--fx-p')));
      const ringTy = tyOf(lastOf(propOf(aboutS, 'ring', 'transform')));
      ok('scroll fx about: lime ring drifts with scroll travel (--fx-p * -42px)', Number.isFinite(p) && same(ringTy, -42 * p, 2), { p, ringTy });
    }
    /* ---------- 3. Tour — removed from home; lives on standalone /gioi-thieu ---------- */
    ok('scroll fx home: tour section is not rendered on home', await page.evaluate(() => !document.getElementById('khoanh-khac') && document.querySelectorAll('.tour-slide, .tour__wave').length === 0));

    /* ---------- 4. Products — stroke, lazy stagger + media zoom/labels/arrow (filters live on /san-pham) ---------- */
    const productTargets = [
      { key: 'corr', sel: '#san-pham .products__corr path', props: ['stroke-dashoffset'] },
      { key: 'corrSvg', sel: '#san-pham .products__corr', props: ['transform'] },
      { key: 'img', sel: '#san-pham .product-item .product-card__media img', props: ['transform', 'opacity', 'animation-name'] },
      { key: 'cat', sel: '#san-pham .product-item .product-card__cat', props: ['transform', 'opacity'] },
      { key: 'arrow', sel: '#san-pham .product-item .round-arrow', props: ['transform', 'opacity'] },
      { key: 'item', sel: '#san-pham .product-item', props: ['opacity', 'transform'] },
      { key: 'p', sel: '#san-pham', props: ['--fx-p'] }
    ];
    const prodS = await sampleScroll(page, '#san-pham', productTargets, 2800);
    runSectionChecks('products', prodS, { stroke: 'corr' });
    const prodEnd = await page.evaluate(() => ({
      inview: document.querySelector('#san-pham').classList.contains('is-inview'),
      lazy: document.querySelector('#san-pham').classList.contains('is-lazy-loaded'),
      items: document.querySelectorAll('#san-pham .product-item').length,
      slides: document.querySelectorAll('.tour-slide').length
    }));
    ok('scroll fx products: section in view + lazy loaded (4 featured cards, no tour on home)', prodEnd.inview && prodEnd.lazy && prodEnd.slides === 0 && prodEnd.items === 4, prodEnd);
    ok('scroll fx products: card photo zooms out (scale > 1.03, dimmed) then settles sharp/untransformed', propOf(prodS, 'img', 'transform').some((t) => scaleOf(t) > 1.03) && anyOpacityBelow(prodS, 'img') && lastOf(propOf(prodS, 'img', 'transform')) === 'none' && lastOf(propOf(prodS, 'img', 'opacity')) === '1', { maxScale: Math.max(...propOf(prodS, 'img', 'transform', scaleOf)), lastT: lastOf(propOf(prodS, 'img', 'transform')), lastOp: lastOf(propOf(prodS, 'img', 'opacity')) });
    ok('scroll fx products: category label + index badge drop in then settle', anyTransform(prodS, 'cat') && anyOpacityBelow(prodS, 'cat') && lastOf(propOf(prodS, 'cat', 'transform')) === 'none' && lastOf(propOf(prodS, 'cat', 'opacity')) === '1', { lastT: lastOf(propOf(prodS, 'cat', 'transform')) });
    ok('scroll fx products: round arrow spins in then settles', anyTransform(prodS, 'arrow') && lastOf(propOf(prodS, 'arrow', 'transform')) === 'none' && lastOf(propOf(prodS, 'arrow', 'opacity')) === '1', { lastT: lastOf(propOf(prodS, 'arrow', 'transform')) });
    ok('scroll fx products: existing lazy stagger on .product-item still runs and settles', anyOpacityBelow(prodS, 'item') && lastOf(propOf(prodS, 'item', 'opacity')) === '1' && lastOf(propOf(prodS, 'item', 'transform')) === 'none', { lastOp: lastOf(propOf(prodS, 'item', 'opacity')), lastT: lastOf(propOf(prodS, 'item', 'transform')) });
    {
      const p = parseFloat(lastOf(propOf(prodS, 'p', '--fx-p')));
      const corrTy = tyOf(lastOf(propOf(prodS, 'corrSvg', 'transform')));
      ok('scroll fx products: dark corrugation decor parallax tracks --fx-p (40px)', Number.isFinite(p) && same(corrTy, 40 * p, 2), { p, corrTy });
    }

    /* hover zoom still wins after entrance animations settle (backwards fill) */
    const firstCard = page.locator('#san-pham .product-item .product-card').first();
    await firstCard.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    const cardBox = await firstCard.boundingBox();
    await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + 70);
    await page.waitForTimeout(800);
    const hover = await page.evaluate(() => {
      const cs = getComputedStyle(document.querySelector('#san-pham .product-item .product-card__media img'));
      return { transform: cs.transform, opacity: cs.opacity };
    });
    ok('scroll fx products: hover zoom works after entrance settles', hover.transform !== 'none' && scaleOf(hover.transform) > 1.05 && hover.opacity === '1', hover);
    await page.mouse.move(4, 4);
    await page.waitForTimeout(350);

    /* ---------- 4b. Solutions — corrugation draw, parallax, lazy gallery entrance + rail stagger + title sweep ---------- */
    const solTargets = [
      { key: 'corr', sel: '#giai-phap .solutions__corr path', props: ['stroke-dashoffset'] },
      { key: 'corrSvg', sel: '#giai-phap .solutions__corr', props: ['transform'] },
      { key: 'glow', sel: '#giai-phap .solutions__glow', props: ['transform'] },
      { key: 'gallery', sel: '#giai-phap .sol-gallery', props: ['opacity', 'transform', 'filter'] },
      { key: 'tab', sel: '#giai-phap .sol-tab', props: ['opacity', 'transform'] },
      { key: 'em', sel: '#giai-phap .section-title em', props: ['background-size'] },
      { key: 'p', sel: '#giai-phap', props: ['--fx-p'] }
    ];
    const solS = await sampleScroll(page, '#giai-phap', solTargets, 3300);
    runSectionChecks('solutions', solS, { stroke: 'corr', bg: 'em' });
    const solEnd = await page.evaluate(() => {
      const sec = document.querySelector('#giai-phap');
      const poster = sec.querySelector('.sol-poster__mat img');
      return {
        inview: sec.classList.contains('is-inview'),
        lazy: sec.classList.contains('is-lazy-loaded'),
        tabs: sec.querySelectorAll('.sol-tab').length,
        posterLoaded: !!poster && poster.complete && poster.naturalWidth > 0,
        title: sec.querySelector('.sol-info__title')?.textContent.replace(/\s+/g, ' ').trim()
      };
    });
    ok('scroll fx solutions: section in view + lazy loaded (6 poster tabs, poster image loaded)', solEnd.inview && solEnd.lazy && solEnd.tabs === 6 && solEnd.posterLoaded && solEnd.title === 'Dễ trưng bày', solEnd);
    ok('scroll fx solutions: gallery lifts out of the lazy veil and settles clear/untransformed', anyOpacityBelow(solS, 'gallery') && lastOf(propOf(solS, 'gallery', 'opacity')) === '1' && lastOf(propOf(solS, 'gallery', 'transform')) === 'none' && lastOf(propOf(solS, 'gallery', 'filter')) === 'none', { firstOp: propOf(solS, 'gallery', 'opacity').slice(0, 4), lastOp: lastOf(propOf(solS, 'gallery', 'opacity')), lastT: lastOf(propOf(solS, 'gallery', 'transform')), lastF: lastOf(propOf(solS, 'gallery', 'filter')) });
    ok('scroll fx solutions: tab rail staggers in after the veil lifts and settles', anyOpacityBelow(solS, 'tab') && lastOf(propOf(solS, 'tab', 'opacity')) === '1' && lastOf(propOf(solS, 'tab', 'transform')) === 'none', { lastOp: lastOf(propOf(solS, 'tab', 'opacity')), lastT: lastOf(propOf(solS, 'tab', 'transform')) });
    {
      const p = parseFloat(lastOf(propOf(solS, 'p', '--fx-p')));
      const corrTy = tyOf(lastOf(propOf(solS, 'corrSvg', 'transform')));
      const glowTy = tyOf(lastOf(propOf(solS, 'glow', 'transform')));
      ok('scroll fx solutions: corrugation + lime glow parallax track --fx-p (-34px / +42px)', Number.isFinite(p) && same(corrTy, -34 * p, 2) && same(glowTy, 42 * p, 2), { p, corrTy, glowTy });
    }

    /* ---------- 5. Members — map, legend, linked clusters (teaser; member cards live on /thanh-vien) ---------- */
    const memberTargets = [
      { key: 'map', sel: '#thanh-vien .map-stage__img', props: ['transform', 'opacity'] },
      { key: 'legend', sel: '#thanh-vien .map-card__legend div', props: ['transform', 'opacity'] },
      { key: 'cluster', sel: '#thanh-vien .map-cluster--north', props: ['transform', 'opacity'] },
      { key: 'em', sel: '#thanh-vien .section-title em', props: ['background-size'] }
    ];
    const memS = await sampleScroll(page, '#thanh-vien', memberTargets, 2800);
    runSectionChecks('members', memS, { bg: 'em' });
    const memEnd = await page.evaluate(() => ({
      inview: document.querySelector('#thanh-vien').classList.contains('is-inview'),
      lazy: document.querySelector('#thanh-vien').classList.contains('is-lazy-loaded'),
      mapRevealed: document.querySelector('#thanh-vien .map-card').classList.contains('is-revealed'),
      cards: document.querySelectorAll('#thanh-vien .member-card').length,
      clusters: document.querySelectorAll('#thanh-vien a.map-cluster').length
    }));
    ok('scroll fx members: teaser section in view + lazy loaded + map card revealed (no cards)', memEnd.inview && memEnd.lazy && memEnd.mapRevealed && memEnd.cards === 0 && memEnd.clusters === 2, memEnd);
    ok('scroll fx members: map image settles from zoom/dim', propOf(memS, 'map', 'transform').some((t) => scaleOf(t) > 1.01) && anyOpacityBelow(memS, 'map', 0.95) && lastOf(propOf(memS, 'map', 'transform')) === 'none' && lastOf(propOf(memS, 'map', 'opacity')) === '1', { lastT: lastOf(propOf(memS, 'map', 'transform')), lastOp: lastOf(propOf(memS, 'map', 'opacity')) });
    ok('scroll fx members: legend figures rise in then settle', anyTransform(memS, 'legend') && anyOpacityBelow(memS, 'legend') && lastOf(propOf(memS, 'legend', 'transform')) === 'none' && lastOf(propOf(memS, 'legend', 'opacity')) === '1', { lastT: lastOf(propOf(memS, 'legend', 'transform')) });
    ok('scroll fx members: map cluster links pop in then settle', anyTransform(memS, 'cluster') && anyOpacityBelow(memS, 'cluster') && lastOf(propOf(memS, 'cluster', 'transform')) === 'none' && lastOf(propOf(memS, 'cluster', 'opacity')) === '1', { lastT: lastOf(propOf(memS, 'cluster', 'transform')) });

    /* ---------- 6. News — feature photo, floating tag + date, title sweep (compact links on home; full side cards on /tin-tuc) ---------- */
    const newsTargets = [
      { key: 'feature', sel: '#tin-tuc .news-feature__media img', props: ['transform', 'opacity'] },
      { key: 'tag', sel: '#tin-tuc .news-tag--float', props: ['transform', 'opacity'] },
      { key: 'date', sel: '#tin-tuc .news-feature__media .news-date', props: ['transform', 'opacity'] },
      { key: 'body', sel: '#tin-tuc .news-feature__body > h3', props: ['opacity', 'transform'] },
      { key: 'em', sel: '#tin-tuc .section-title em', props: ['background-size'] }
    ];
    const newsS = await sampleScroll(page, '#tin-tuc', newsTargets, 2700);
    runSectionChecks('news', newsS, { bg: 'em' });
    const newsEnd = await page.evaluate(() => ({
      inview: document.querySelector('#tin-tuc').classList.contains('is-inview'),
      lazy: document.querySelector('#tin-tuc').classList.contains('is-lazy-loaded'),
      links: document.querySelectorAll('#tin-tuc .news-link').length,
      cards: document.querySelectorAll('#tin-tuc .news-card').length
    }));
    ok('scroll fx news: preview in view + lazy loaded (1 feature + 2 compact links, no side cards)', newsEnd.inview && newsEnd.lazy && newsEnd.links === 2 && newsEnd.cards === 0, newsEnd);
    ok('scroll fx news: feature photo zooms out then settles', propOf(newsS, 'feature', 'transform').some((t) => scaleOf(t) > 1.03) && anyOpacityBelow(newsS, 'feature') && lastOf(propOf(newsS, 'feature', 'transform')) === 'none' && lastOf(propOf(newsS, 'feature', 'opacity')) === '1', { maxScale: Math.max(...propOf(newsS, 'feature', 'transform', scaleOf)), lastT: lastOf(propOf(newsS, 'feature', 'transform')) });
    ok('scroll fx news: floating tag + date settle over the feature photo', anyTransform(newsS, 'tag') && anyOpacityBelow(newsS, 'tag') && lastOf(propOf(newsS, 'tag', 'transform')) === 'none' && lastOf(propOf(newsS, 'tag', 'opacity')) === '1' && anyTransform(newsS, 'date') && anyOpacityBelow(newsS, 'date') && lastOf(propOf(newsS, 'date', 'transform')) === 'none' && lastOf(propOf(newsS, 'date', 'opacity')) === '1', { tagLast: lastOf(propOf(newsS, 'tag', 'transform')), dateLast: lastOf(propOf(newsS, 'date', 'transform')) });
    ok('scroll fx news: existing lazy stagger on body copy still runs and settles', anyOpacityBelow(newsS, 'body') && lastOf(propOf(newsS, 'body', 'opacity')) === '1' && lastOf(propOf(newsS, 'body', 'transform')) === 'none', { lastOp: lastOf(propOf(newsS, 'body', 'opacity')) });

    /* ---------- 7. Contact band — stroke, method icons/arrows, method stagger (form + trust icons live on /lien-he) ---------- */
    const contactTargets = [
      { key: 'corr', sel: '#lien-he .contact__corr path', props: ['stroke-dashoffset'] },
      { key: 'corrSvg', sel: '#lien-he .contact__corr', props: ['transform'] },
      { key: 'icon', sel: '#lien-he .contact-method .contact-method__icon', props: ['transform', 'opacity'] },
      { key: 'arrow', sel: '#lien-he .contact-method .contact-method__arrow', props: ['transform', 'opacity'] },
      { key: 'method', sel: '#lien-he .contact-method', props: ['opacity', 'transform'] },
      { key: 'em', sel: '#lien-he .section-title em', props: ['background-size'] }
    ];
    const contactS = await sampleScroll(page, '#lien-he', contactTargets, 2800);
    runSectionChecks('contact', contactS, { stroke: 'corr', bg: 'em' });
    const contactEnd = await page.evaluate(() => ({
      inview: document.querySelector('#lien-he').classList.contains('is-inview'),
      lazy: document.querySelector('#lien-he').classList.contains('is-lazy-loaded'),
      band: document.querySelector('#lien-he').classList.contains('contact--band'),
      form: !!document.querySelector('#lien-he #contactForm'),
      methods: document.querySelectorAll('#lien-he .contact-method').length
    }));
    ok('scroll fx contact: band in view + lazy loaded (no form on home)', contactEnd.inview && contactEnd.lazy && contactEnd.band && !contactEnd.form && contactEnd.methods === 2, contactEnd);
    ok('scroll fx contact: method icons pop in then settle', anyTransform(contactS, 'icon') && anyOpacityBelow(contactS, 'icon') && lastOf(propOf(contactS, 'icon', 'transform')) === 'none' && lastOf(propOf(contactS, 'icon', 'opacity')) === '1', { lastT: lastOf(propOf(contactS, 'icon', 'transform')) });
    ok('scroll fx contact: method arrows slide in from right then settle', propOf(contactS, 'arrow', 'transform', txOf).some((v) => v > 0.8) && anyOpacityBelow(contactS, 'arrow') && lastOf(propOf(contactS, 'arrow', 'transform')) === 'none' && lastOf(propOf(contactS, 'arrow', 'opacity')) === '1', { maxTx: Math.max(...propOf(contactS, 'arrow', 'transform', txOf)), lastT: lastOf(propOf(contactS, 'arrow', 'transform')) });
    ok('scroll fx contact: existing lazy stagger on .contact-method still runs and settles', anyOpacityBelow(contactS, 'method') && lastOf(propOf(contactS, 'method', 'opacity')) === '1' && lastOf(propOf(contactS, 'method', 'transform')) === 'none', { lastOp: lastOf(propOf(contactS, 'method', 'opacity')), lastT: lastOf(propOf(contactS, 'method', 'transform')) });
    {
      const corrT = lastOf(propOf(contactS, 'corrSvg', 'transform'));
      const m = mat(corrT);
      ok('scroll fx contact: corrugation keeps its -8deg tilt while parallaxing', m && same(m.a, Math.cos(-8 * Math.PI / 180), 0.01) && same(m.b, Math.sin(-8 * Math.PI / 180), 0.01), corrT);
    }

    /* ---------- 8. Footer — hairline sweep + columns settle in (fresh load so the short
       contact band above it has not already brought the footer into view) ---------- */
    const pFoot = await ctx.newPage();
    const errorsFoot = [];
    watch(pFoot, errorsFoot);
    await pFoot.goto(BASE + '/', { waitUntil: 'load' });
    await waitReady(pFoot);
    await pFoot.waitForTimeout(500);
    const footerTargets = [
      { key: 'bar', sel: '.footer', pseudo: '::before', props: ['transform'] },
      { key: 'brand', sel: '.footer__brand', props: ['transform', 'opacity'] },
      { key: 'col2', sel: '.footer__top > :nth-child(2)', props: ['transform', 'opacity'] },
      { key: 'bottom', sel: '.footer__bottom', props: ['transform', 'opacity'] }
    ];
    const footS = await sampleScroll(pFoot, '.footer', footerTargets, 2000, 'end');
    runSectionChecks('footer', footS, {});
    const footEnd = await pFoot.evaluate(() => ({
      inview: document.querySelector('.footer').classList.contains('is-inview'),
      bar: getComputedStyle(document.querySelector('.footer'), '::before').transform,
      brand: getComputedStyle(document.querySelector('.footer__brand')).transform,
      brandOp: getComputedStyle(document.querySelector('.footer__brand')).opacity,
      bottomOp: getComputedStyle(document.querySelector('.footer__bottom')).opacity,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    }));
    {
      const scales = propOf(footS, 'bar', 'transform', scaleOf);
      ok('scroll fx footer: tricolour hairline sweeps open (scaleX 0 -> 1)', countMid(scales, 0.04, 0.96) >= 6 && same(lastOf(scales), 1, 0.02) && footEnd.inview, { mid: countMid(scales, 0.04, 0.96), last: lastOf(scales), inview: footEnd.inview });
    }
    ok('scroll fx footer: brand, link column and bottom bar settle to none/1', anyTransform(footS, 'brand') && anyOpacityBelow(footS, 'brand') && footEnd.brand === 'none' && footEnd.brandOp === '1' && anyTransform(footS, 'col2') && anyOpacityBelow(footS, 'col2') && lastOf(propOf(footS, 'col2', 'transform')) === 'none' && anyTransform(footS, 'bottom') && anyOpacityBelow(footS, 'bottom') && footEnd.bottomOp === '1', { footEnd, col2T: lastOf(propOf(footS, 'col2', 'transform')), bottomT: lastOf(propOf(footS, 'bottom', 'transform')) });
    ok('scroll fx footer page: no console/page/request errors', errorsFoot.length === 0, errorsFoot);
    await pFoot.close();

    /* ---------- 8b. Home About is the compact variant: no core-values strip ---------- */
    ok('scroll fx about: home compact variant omits the core-values strip', await page.evaluate(() => !document.querySelector('#gioi-thieu .values') && !document.querySelector('#gioi-thieu .values__chips') && document.querySelectorAll('#gioi-thieu .pillar').length === 3));

    /* ---------- 9. Parallax tracks window scroll on the hero ---------- */
    await scrollWindowInstant(page, 0);
    await page.waitForTimeout(350);
    const pa = await page.evaluate(() => ({
      y: Math.round(window.scrollY),
      p: document.querySelector('#trang-chu').style.getPropertyValue('--fx-p'),
      blob: getComputedStyle(document.querySelector('.hero__blob--blue')).transform,
      blobLime: getComputedStyle(document.querySelector('.hero__blob--lime')).transform
    }));
    await scrollWindowInstant(page, 360);
    await page.waitForTimeout(350);
    const pb = await page.evaluate(() => ({
      y: Math.round(window.scrollY),
      p: document.querySelector('#trang-chu').style.getPropertyValue('--fx-p'),
      blob: getComputedStyle(document.querySelector('.hero__blob--blue')).transform,
      blobLime: getComputedStyle(document.querySelector('.hero__blob--lime')).transform,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    }));
    ok('scroll fx parallax: hero decor drifts live with window scroll (--fx-p changes -> transform changes)', pa.p !== pb.p && Math.abs(tyOf(pb.blob) - tyOf(pa.blob)) > 5 && same(tyOf(pa.blob), -64 * parseFloat(pa.p), 2) && same(tyOf(pb.blob), -64 * parseFloat(pb.p), 2) && Math.abs(tyOf(pb.blobLime) - 48 * parseFloat(pb.p)) <= 2 && pb.overflow === 0, { pa, pb });

    /* ---------- 10. Whole-page finale: every entrance settled, strokes drawn, no overflow ---------- */
    await page.waitForTimeout(400);
    const fin = await page.evaluate(() => {
      const sels = [
        '.kicker__num', '.kicker__icon', '.pillar__num',
        '.hero__stamp', '.hero__card', '.hero__proof-icons span', '.stat__label',
        '.product-card__media img', '.product-card__cat', '.product-card__idx', '.round-arrow', '.filter-btn',
        '.sol-tab', '.sol-poster__mat', '.sol-info__title', '.sol-metric',
        '.map-stage__img', '.map-card__legend div', '.map-cluster', '.member-card__idx', '.member-card__tag',
        '.news-feature__media img', '.news-tag--float', '.news-feature__media .news-date', '.news-card__media img',
        '.contact-method__icon', '.contact-method__arrow', '.contact__trust-icons span',
        '.contact-form > .contact-form__head', '.contact-form > .form-row', '.contact-form > .field',
        '.contact-form > .checkbox', '.contact-form > .btn--block', '.contact-form > .form-note',
        '.footer__top > *', '.footer__bottom'
      ];
      const isNone = (t) => t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)';
      const bad = [];
      for (const sel of sels) {
        for (const el of document.querySelectorAll(sel)) {
          const cs = getComputedStyle(el);
          if (cs.opacity !== '1' || !isNone(cs.transform)) bad.push({ sel, op: cs.opacity, t: cs.transform });
        }
      }
      const outline = getComputedStyle(document.querySelector('.hero__outline'));
      const strokes = [...document.querySelectorAll('.fx-stroke path')].map((p) => parseFloat(getComputedStyle(p).strokeDashoffset));
      const ems = [...document.querySelectorAll('main .section-title em')].map((em) => getComputedStyle(em).backgroundSize);
      const inview = [...document.querySelectorAll('main section[id].is-inview, footer.footer.is-inview')].map((e) => e.id || 'footer');
      return {
        bad: bad.slice(0, 8),
        badCount: bad.length,
        outlineAnim: outline.animationName,
        outlineOk: outline.opacity === '1' && /^matrix\(/.test(outline.transform),
        strokesDrawn: strokes.every((v) => v <= 0.05),
        strokesCount: strokes.length,
        emsAllSwept: ems.length >= 5 && ems.every((v) => v.startsWith('100%')),
        ems,
        inview,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        focusing: document.querySelectorAll('.is-focusing').length
      };
    });
    ok('scroll fx finale: all entrance targets settled (opacity 1, transform none)', fin.badCount === 0 && fin.outlineOk, fin.bad);
    ok('scroll fx finale: every decorative stroke fully drawn', fin.strokesDrawn && fin.strokesCount >= 30, { drawn: fin.strokesDrawn, count: fin.strokesCount });
    ok('scroll fx finale: every section title highlight swept to 100%', fin.emsAllSwept, fin.ems);
    ok('scroll fx finale: all 7 sections + footer marked in view, no focus classes, no overflow', fin.inview.length === 8 && fin.inview.includes('giai-phap') && fin.inview.includes('footer') && !fin.inview.includes('khoanh-khac') && fin.focusing === 0 && fin.overflow === 0, { inview: fin.inview, overflow: fin.overflow });
    ok('scroll fx desktop: no console/page/request errors', errors.length === 0, errors);

    /* ---------- 11. Standalone /gioi-thieu shares the scroll FX ---------- */
    const p2 = await ctx.newPage();
    const errors2 = [];
    watch(p2, errors2);
    const resp2 = await p2.goto(BASE + '/gioi-thieu', { waitUntil: 'load' });
    await waitReady(p2);
    await p2.waitForTimeout(300);
    const sa = await p2.evaluate(() => ({
      fxOn: document.documentElement.classList.contains('fx-on'),
      heroInview: document.querySelector('#trang-chu').classList.contains('is-inview'),
      tourInview: document.querySelector('#khoanh-khac').classList.contains('is-inview'),
      strokes: document.querySelectorAll('.fx-stroke').length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    }));
    ok('scroll fx standalone /gioi-thieu: boots with hero in view (6 decorative SVGs on this page) and tour waiting', resp2.ok() && sa.fxOn && sa.heroInview && !sa.tourInview && sa.strokes === 6 && sa.overflow === 0, sa);
    /* 11a. About core-values strip lives on standalone /gioi-thieu */
    {
      const valS = await sampleScroll(p2, '#gioi-thieu .values', [
        { key: 'values', sel: '#gioi-thieu .values__label', props: ['transform', 'opacity'] },
        { key: 'bar', sel: '#gioi-thieu .values__label', pseudo: '::after', props: ['transform'] }
      ], 2000, 'center');
      const barScales = propOf(valS, 'bar', 'transform', scaleOf);
      ok('scroll fx standalone /gioi-thieu about: core-values label slides in, underline grows, both settle', anyTransform(valS, 'values') && anyOpacityBelow(valS, 'values') && lastOf(propOf(valS, 'values', 'transform')) === 'none' && lastOf(propOf(valS, 'values', 'opacity')) === '1' && countMid(barScales, 0.04, 0.96) >= 3 && same(lastOf(barScales), 1, 0.03), { lastT: lastOf(propOf(valS, 'values', 'transform')), midBar: countMid(barScales, 0.04, 0.96), lastBar: lastOf(barScales) });
    }
    /* 11b. Tour — stroke draw, kicker icon pop, title sweep, blob parallax */
    const tourTargets = [
      { key: 'wave', sel: '#khoanh-khac .tour__wave path', props: ['stroke-dashoffset'] },
      { key: 'blob', sel: '#khoanh-khac .tour__blob', props: ['transform'] },
      { key: 'kicon', sel: '#khoanh-khac .kicker__icon', props: ['transform', 'opacity'] },
      { key: 'em', sel: '#khoanh-khac .section-title em', props: ['background-size'] },
      { key: 'p', sel: '#khoanh-khac', props: ['--fx-p'] }
    ];
    const tourS = await sampleScroll(p2, '#khoanh-khac', tourTargets, 2500);
    runSectionChecks('standalone /gioi-thieu tour', tourS, { stroke: 'wave', bg: 'em' });
    ok('scroll fx standalone /gioi-thieu tour: section marked in view + lazy loaded', await p2.evaluate(() => document.querySelector('#khoanh-khac').classList.contains('is-inview') && document.querySelector('#khoanh-khac').classList.contains('is-lazy-loaded')));
    ok('scroll fx standalone /gioi-thieu tour: camera kicker icon pops and settles', anyTransform(tourS, 'kicon') && Math.max(...propOf(tourS, 'kicon', 'transform', scaleOf)) > 1.01 && lastOf(propOf(tourS, 'kicon', 'transform')) === 'none' && lastOf(propOf(tourS, 'kicon', 'opacity')) === '1', { maxScale: Math.max(...propOf(tourS, 'kicon', 'transform', scaleOf)) });
    {
      const p = parseFloat(lastOf(propOf(tourS, 'p', '--fx-p')));
      const blobTy = tyOf(lastOf(propOf(tourS, 'blob', 'transform')));
      ok('scroll fx standalone /gioi-thieu tour: lime blob parallax tracks --fx-p (-56px)', Number.isFinite(p) && same(blobTy, -56 * p, 2), { p, blobTy });
    }
    ok('scroll fx standalone /gioi-thieu: no console/page/request errors', errors2.length === 0, errors2);

    /* ---------- 12. Standalone pages keep the full-section FX (moved off home) ---------- */
    {
      /* /san-pham: category filter pills rise in */
      const p3 = await ctx.newPage();
      const errors3 = [];
      watch(p3, errors3);
      await p3.goto(BASE + '/san-pham', { waitUntil: 'load' });
      await waitReady(p3);
      await p3.waitForTimeout(300);
      const filterS = await sampleScroll(p3, '#san-pham .filters', [
        { key: 'filter', sel: '#san-pham .filters .filter-btn', props: ['transform', 'opacity'] }
      ], 2400, 'center');
      ok('scroll fx standalone /san-pham: filter pills rise in then settle', anyTransform(filterS, 'filter') && anyOpacityBelow(filterS, 'filter') && lastOf(propOf(filterS, 'filter', 'transform')) === 'none' && lastOf(propOf(filterS, 'filter', 'opacity')) === '1', { lastT: lastOf(propOf(filterS, 'filter', 'transform')) });
      ok('scroll fx standalone /san-pham: 5 filter pills + no console errors', await p3.evaluate(() => document.querySelectorAll('#san-pham .filters .filter-btn').length === 5) && errors3.length === 0, errors3);
      await p3.close();

      /* /thanh-vien: member card index/tag accents + lazy stagger */
      const p4 = await ctx.newPage();
      const errors4 = [];
      watch(p4, errors4);
      await p4.goto(BASE + '/thanh-vien', { waitUntil: 'load' });
      await waitReady(p4);
      await p4.waitForTimeout(300);
      const memberS = await sampleScroll(p4, '#thanh-vien', [
        { key: 'idx', sel: '#thanh-vien .member-card:not([hidden]) .member-card__idx', props: ['transform', 'opacity'] },
        { key: 'tag', sel: '#thanh-vien .member-card:not([hidden]) .member-card__tag', props: ['transform', 'opacity'] },
        { key: 'card', sel: '#thanh-vien .member-card:not([hidden])', props: ['opacity', 'transform'] }
      ], 2800, 'center');
      ok('scroll fx standalone /thanh-vien: card index slide-in + lime rule grows then settles', anyTransform(memberS, 'idx') && anyOpacityBelow(memberS, 'idx') && lastOf(propOf(memberS, 'idx', 'transform')) === 'none' && lastOf(propOf(memberS, 'idx', 'opacity')) === '1', { lastT: lastOf(propOf(memberS, 'idx', 'transform')) });
      ok('scroll fx standalone /thanh-vien: card tag pops in then settles', anyTransform(memberS, 'tag') && anyOpacityBelow(memberS, 'tag') && lastOf(propOf(memberS, 'tag', 'transform')) === 'none' && lastOf(propOf(memberS, 'tag', 'opacity')) === '1', { lastT: lastOf(propOf(memberS, 'tag', 'transform')) });
      ok('scroll fx standalone /thanh-vien: lazy stagger on .member-card runs and settles (8 cards)', anyOpacityBelow(memberS, 'card') && lastOf(propOf(memberS, 'card', 'opacity')) === '1' && lastOf(propOf(memberS, 'card', 'transform')) === 'none' && await p4.evaluate(() => document.querySelectorAll('#memberGrid .member-card').length === 8), { lastOp: lastOf(propOf(memberS, 'card', 'opacity')), lastT: lastOf(propOf(memberS, 'card', 'transform')) });
      ok('scroll fx standalone /thanh-vien: no console errors', errors4.length === 0, errors4);
      await p4.close();

      /* /tin-tuc: full side-card photos zoom out and settle */
      const p5 = await ctx.newPage();
      const errors5 = [];
      watch(p5, errors5);
      await p5.goto(BASE + '/tin-tuc', { waitUntil: 'load' });
      await waitReady(p5);
      await p5.waitForTimeout(300);
      const sideS = await sampleScroll(p5, '#tin-tuc', [
        { key: 'side', sel: '#tin-tuc .news-card .news-card__media img', props: ['transform', 'opacity'] }
      ], 2700);
      ok('scroll fx standalone /tin-tuc: side card photo zooms out then settles', propOf(sideS, 'side', 'transform').some((t) => scaleOf(t) > 1.03) && anyOpacityBelow(sideS, 'side') && lastOf(propOf(sideS, 'side', 'transform')) === 'none' && lastOf(propOf(sideS, 'side', 'opacity')) === '1', { maxScale: Math.max(...propOf(sideS, 'side', 'transform', scaleOf)), lastT: lastOf(propOf(sideS, 'side', 'transform')) });
      ok('scroll fx standalone /tin-tuc: 2 full side cards + no console errors', await p5.evaluate(() => document.querySelectorAll('#tin-tuc .news-card').length === 2 && document.querySelectorAll('#tin-tuc .news-link').length === 0) && errors5.length === 0, errors5);
      await p5.close();

      /* /lien-he: trust icons + full form cascade + stagger */
      const p6 = await ctx.newPage();
      const errors6 = [];
      watch(p6, errors6);
      await p6.goto(BASE + '/lien-he', { waitUntil: 'load' });
      await waitReady(p6);
      await p6.waitForTimeout(300);
      const formS = await sampleScroll(p6, '#lien-he', [
        { key: 'trust', sel: '#lien-he .contact__trust-icons span', props: ['transform', 'opacity'] },
        { key: 'head', sel: '#lien-he .contact-form > .contact-form__head', props: ['transform', 'opacity'] },
        { key: 'row2', sel: '#lien-he .contact-form > .form-row:nth-child(3)', props: ['transform', 'opacity'] },
        { key: 'btn', sel: '#lien-he .contact-form > .btn--block', props: ['transform', 'opacity'] }
      ], 2800);
      ok('scroll fx standalone /lien-he: trust icons pop in then settle', anyTransform(formS, 'trust') && anyOpacityBelow(formS, 'trust') && lastOf(propOf(formS, 'trust', 'transform')) === 'none' && lastOf(propOf(formS, 'trust', 'opacity')) === '1', { lastT: lastOf(propOf(formS, 'trust', 'transform')) });
      ok('scroll fx standalone /lien-he: form head, row and submit button each cascade and settle', ['head', 'row2', 'btn'].every((k) => anyTransform(formS, k) && anyOpacityBelow(formS, k) && lastOf(propOf(formS, k, 'transform')) === 'none' && lastOf(propOf(formS, k, 'opacity')) === '1'), { head: lastOf(propOf(formS, 'head', 'transform')), row2: lastOf(propOf(formS, 'row2', 'transform')), btn: lastOf(propOf(formS, 'btn', 'transform')) });
      {
        const states = formS.map((s, i) => ({
          t: s.t,
          head: num(itemAt(formS, 'head', i) && itemAt(formS, 'head', i).opacity),
          row2: num(itemAt(formS, 'row2', i) && itemAt(formS, 'row2', i).opacity),
          btn: num(itemAt(formS, 'btn', i) && itemAt(formS, 'btn', i).opacity)
        }));
        const triggerIdx = states.findIndex((x) => x.head < 0.5 && x.btn < 0.5);
        const triggerT = triggerIdx >= 0 ? states[triggerIdx].t : 0;
        const firstAbove = (key) => { const f = states.find((x) => x.t >= triggerT && x[key] > 0.03); return f ? f.t : Infinity; };
        const tHead = firstAbove('head');
        const tRow2 = firstAbove('row2');
        const tBtn = firstAbove('btn');
        ok('scroll fx standalone /lien-he: form fields cascade in a stagger (head -> row -> button)', triggerIdx >= 0 && tRow2 - tHead >= 50 && tBtn - tHead >= 180, { triggerIdx, tHead, tRow2, tBtn });
      }
      ok('scroll fx standalone /lien-he: no console errors', errors6.length === 0, errors6);
      await p6.close();
    }

    await ctx.close();
  }

  /* ======================= MOBILE 390x844 ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await waitReady(page);
    await page.waitForTimeout(350);

    const mb = await page.evaluate(() => ({
      fxOn: document.documentElement.classList.contains('fx-on'),
      strokes: document.querySelectorAll('.fx-stroke').length,
      inview: [...document.querySelectorAll('main section[id].is-inview, footer.footer.is-inview')].map((e) => e.id || 'footer'),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    }));
    ok('scroll fx mobile 390: fx-on + 8 strokes normalised, only hero in view at boot, no overflow', mb.fxOn && mb.strokes === 8 && mb.inview.join(',') === 'trang-chu' && mb.overflow === 0, mb);

    /* Products (visible corrugation stroke + card media) */
    const mProd = await sampleScroll(page, '#san-pham', [
      { key: 'corr', sel: '#san-pham .products__corr path', props: ['stroke-dashoffset'] },
      { key: 'img', sel: '#san-pham .product-item .product-card__media img', props: ['transform', 'opacity'] },
      { key: 'cat', sel: '#san-pham .product-item .product-card__cat', props: ['transform', 'opacity'] },
      { key: 'em', sel: '#san-pham .section-title em', props: ['background-size'] },
      { key: 'corrSvg', sel: '#san-pham .products__corr', props: ['transform'] },
      { key: 'p', sel: '#san-pham', props: ['--fx-p'] }
    ], 2900);
    runSectionChecks('mobile products', mProd, { stroke: 'corr', bg: 'em' });
    ok('scroll fx mobile 390: products in view + lazy loaded + card photo/tag animate and settle', await page.evaluate(() => document.querySelector('#san-pham').classList.contains('is-inview') && document.querySelector('#san-pham').classList.contains('is-lazy-loaded')) && propOf(mProd, 'img', 'transform').some((t) => scaleOf(t) > 1.03) && anyOpacityBelow(mProd, 'img') && lastOf(propOf(mProd, 'img', 'transform')) === 'none' && lastOf(propOf(mProd, 'img', 'opacity')) === '1' && anyTransform(mProd, 'cat') && lastOf(propOf(mProd, 'cat', 'transform')) === 'none', { maxScale: Math.max(...propOf(mProd, 'img', 'transform', scaleOf)), imgLastT: lastOf(propOf(mProd, 'img', 'transform')), catLastT: lastOf(propOf(mProd, 'cat', 'transform')) });
    {
      const p = parseFloat(lastOf(propOf(mProd, 'p', '--fx-p')));
      const corrTy = tyOf(lastOf(propOf(mProd, 'corrSvg', 'transform')));
      ok('scroll fx mobile 390: products corrugation parallax tracks --fx-p', Number.isFinite(p) && same(corrTy, 40 * p, 2), { p, corrTy });
    }

    /* Solutions gallery (lazy veil -> stage settles, poster loads on mobile; rail follows once scrolled to) */
    await scrollInstant(page, '#giai-phap');
    await page.waitForFunction(() => document.querySelector('#giai-phap').classList.contains('is-lazy-loaded'), null, { timeout: 5000 });
    await page.waitForTimeout(1700);
    const mSol = await page.evaluate(() => {
      const sec = document.querySelector('#giai-phap');
      const chk = (el) => el && getComputedStyle(el).opacity === '1' && getComputedStyle(el).transform === 'none' && getComputedStyle(el).filter === 'none';
      const gallery = sec.querySelector('.sol-gallery');
      const poster = sec.querySelector('.sol-poster__mat img');
      return {
        inview: sec.classList.contains('is-inview'),
        gallery: chk(gallery),
        railWaiting: getComputedStyle(sec.querySelector('.sol-rail')).opacity === '0',
        tabs: sec.querySelectorAll('.sol-tab').length,
        galleryAnims: gallery.getAnimations().length,
        posterLoaded: !!poster && poster.complete && poster.naturalWidth > 0,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });
    ok('scroll fx mobile 390: solutions gallery settles clear (6 tabs, poster loaded), rail still waiting below fold, no overflow', mSol.inview && mSol.gallery && mSol.railWaiting && mSol.tabs === 6 && mSol.galleryAnims === 0 && mSol.posterLoaded && mSol.overflow === 0, mSol);
    await page.evaluate(() => document.querySelector('#giai-phap .sol-rail').scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page.waitForFunction(() => document.querySelector('#giai-phap .sol-rail').classList.contains('is-revealed'), null, { timeout: 4000 });
    await page.waitForTimeout(1700);
    const mSolRail = await page.evaluate(() => {
      const rail = document.querySelector('#giai-phap .sol-rail');
      const cs = getComputedStyle(rail);
      return {
        revealed: rail.classList.contains('is-revealed'),
        op: cs.opacity,
        tf: cs.transform,
        fl: cs.filter,
        anims: rail.getAnimations().length,
        activeTab: document.querySelector('#giai-phap .sol-tab[aria-selected="true"]')?.id,
        progress: getComputedStyle(document.querySelector('#giai-phap .sol-progress__bar')).animationName,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });
    ok('scroll fx mobile 390: solutions rail reveals on scroll (tabs settle, autoplay progress runs), no overflow', mSolRail.revealed && mSolRail.op === '1' && mSolRail.tf === 'none' && mSolRail.fl === 'none' && mSolRail.anims === 0 && /^sol-tab-/.test(mSolRail.activeTab || '') && mSolRail.progress === 'solProgress' && mSolRail.overflow === 0, mSolRail);

    /* News */
    const mNews = await sampleScroll(page, '#tin-tuc', [
      { key: 'feature', sel: '#tin-tuc .news-feature__media img', props: ['transform', 'opacity'] },
      { key: 'em', sel: '#tin-tuc .section-title em', props: ['background-size'] }
    ], 2600);
    runSectionChecks('mobile news', mNews, { bg: 'em' });
    ok('scroll fx mobile 390: news in view + lazy loaded + feature photo animates and settles', await page.evaluate(() => document.querySelector('#tin-tuc').classList.contains('is-inview') && document.querySelector('#tin-tuc').classList.contains('is-lazy-loaded')) && propOf(mNews, 'feature', 'transform').some((t) => scaleOf(t) > 1.03) && anyOpacityBelow(mNews, 'feature') && lastOf(propOf(mNews, 'feature', 'transform')) === 'none' && lastOf(propOf(mNews, 'feature', 'opacity')) === '1', { maxScale: Math.max(...propOf(mNews, 'feature', 'transform', scaleOf)), lastT: lastOf(propOf(mNews, 'feature', 'transform')) });

    /* Members + Contact + Footer settle cleanly on mobile */
    await scrollInstant(page, '#thanh-vien');
    await page.waitForFunction(() => document.querySelector('#thanh-vien').classList.contains('is-lazy-loaded'), null, { timeout: 5000 });
    await page.waitForTimeout(1900);
    const mMem = await page.evaluate(() => {
      const legend = document.querySelector('#thanh-vien .map-card__legend div');
      const map = document.querySelector('#thanh-vien .map-stage__img');
      const cluster = document.querySelector('#thanh-vien .map-cluster');
      const chk = (el) => el && getComputedStyle(el).opacity === '1' && getComputedStyle(el).transform === 'none';
      return { inview: document.querySelector('#thanh-vien').classList.contains('is-inview'), legend: chk(legend), map: chk(map), cluster: chk(cluster), cards: document.querySelectorAll('#thanh-vien .member-card').length, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    ok('scroll fx mobile 390: members teaser map/legend/cluster settle cleanly, no overflow', mMem.inview && mMem.legend && mMem.map && mMem.cluster && mMem.cards === 0 && mMem.overflow === 0, mMem);

    await scrollInstant(page, '#lien-he');
    await page.waitForFunction(() => document.querySelector('#lien-he').classList.contains('is-lazy-loaded'), null, { timeout: 5000 });
    await page.waitForTimeout(2300);
    const mCon = await page.evaluate(() => {
      const icon = document.querySelector('#lien-he .contact-method__icon');
      const arrow = document.querySelector('#lien-he .contact-method__arrow');
      const corr = document.querySelector('#lien-he .contact__corr path');
      const chk = (el) => el && getComputedStyle(el).opacity === '1' && getComputedStyle(el).transform === 'none';
      return { inview: document.querySelector('#lien-he').classList.contains('is-inview'), icon: chk(icon), arrow: chk(arrow), band: document.querySelector('#lien-he').classList.contains('contact--band'), form: !!document.querySelector('#lien-he #contactForm'), dash: parseFloat(getComputedStyle(corr).strokeDashoffset), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    ok('scroll fx mobile 390: contact band icons/stroke settle cleanly (no form), no overflow', mCon.inview && mCon.icon && mCon.arrow && mCon.band && !mCon.form && mCon.dash <= 0.05 && mCon.overflow === 0, mCon);

    await scrollInstant(page, '.footer', 'end');
    await page.waitForFunction(() => document.querySelector('.footer').classList.contains('is-inview'), null, { timeout: 4000 });
    await page.waitForTimeout(1800);
    const mFoot = await page.evaluate(() => {
      const bar = getComputedStyle(document.querySelector('.footer'), '::before').transform;
      const brand = document.querySelector('.footer__brand');
      return { inview: document.querySelector('.footer').classList.contains('is-inview'), barScale: (() => { const m = String(bar).match(/^matrix\(([^)]+)\)$/); return m ? parseFloat(m[1].split(',')[0]) : NaN; })(), brandOk: getComputedStyle(brand).opacity === '1' && getComputedStyle(brand).transform === 'none', overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    ok('scroll fx mobile 390: footer hairline opens + columns settle, no overflow', mFoot.inview && same(mFoot.barScale, 1, 0.02) && mFoot.brandOk && mFoot.overflow === 0, mFoot);
    ok('scroll fx mobile 390: no console/page/request errors', errors.length === 0, errors);

    await ctx.close();
  }

  /* ======================= REDUCED MOTION ======================= */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = [];
    watch(page, errors);
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await waitReady(page);
    await page.waitForTimeout(500);

    const rm = await page.evaluate(() => {
      const cs = (sel, pseudo) => getComputedStyle(document.querySelector(sel), pseudo || undefined);
      const targets = [
        ['#gioi-thieu .section-title em', ['background-image']],
        ['.hero__blob--blue', ['transform']],
        ['.about__ring', ['transform']],
        ['.products__glow', ['transform']],
        ['.solutions__corr', ['transform']],
        ['#giai-phap .sol-gallery', ['animation-name', 'opacity', 'transform', 'filter']],
        ['#giai-phap .sol-poster__mat', ['animation-name', 'opacity', 'transform']],
        ['#giai-phap .sol-info__title', ['animation-name', 'opacity', 'transform']],
        ['#giai-phap .sol-metric', ['animation-name', 'opacity', 'transform']],
        ['#giai-phap .sol-progress__bar', ['animation-name', 'transform']],
        ['.contact__corr', ['transform']],
        ['.mark-swash path', ['stroke-dashoffset', 'stroke-dasharray']],
        ['.about__corr path', ['stroke-dashoffset', 'stroke-dasharray', 'transition-duration']],
        ['#gioi-thieu .kicker__num', ['animation-name', 'opacity', 'transform']],
        ['#gioi-thieu .pillar__num', ['animation-name', 'opacity', 'transform']],
        ['#san-pham .product-card__media img', ['animation-name', 'opacity', 'transform']],
        ['#thanh-vien .map-cluster--north', ['animation-name', 'opacity', 'transform']],
        ['#tin-tuc .news-feature__media img', ['animation-name', 'opacity', 'transform']],
        ['#tin-tuc .news-tag--float', ['animation-name', 'opacity', 'transform']],
        ['#tin-tuc .news-link__media img', ['animation-name', 'opacity', 'transform']],
        ['#lien-he .contact-method__icon', ['animation-name', 'opacity', 'transform']],
        ['.footer__brand', ['animation-name', 'opacity', 'transform']],
        ['.stat__label', ['animation-name', 'opacity', 'transform']]
      ];
      const styles = {};
      for (const [sel, props] of targets) {
        const c = cs(sel);
        styles[sel] = {};
        for (const p of props) styles[sel][p] = c.getPropertyValue(p);
      }
      const bar = cs('.footer', '::before');
      return {
        fxOn: document.documentElement.classList.contains('fx-on'),
        strokes: document.querySelectorAll('.fx-stroke').length,
        pathLengths: document.querySelectorAll('[pathLength]').length,
        inview: document.querySelectorAll('.is-inview').length,
        solPlay: !!document.querySelector('#giai-phap .sol-play'),
        solProgress: !!document.querySelector('#giai-phap .sol-progress__bar.is-running'),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        styles,
        footerBar: { transform: bar.transform, transition: bar.transitionDuration },
        revealVisible: [...document.querySelectorAll('[data-reveal]')].every((el) => el.classList.contains('is-revealed') && getComputedStyle(el).opacity === '1' && getComputedStyle(el).filter === 'none')
      };
    });
    ok('reduced motion: no fx-on, no stroke prep, no is-inview markers, no overflow', !rm.fxOn && rm.strokes === 0 && rm.pathLengths === 0 && rm.inview === 0 && rm.overflow === 0, { fxOn: rm.fxOn, strokes: rm.strokes, pathLengths: rm.pathLengths, inview: rm.inview, overflow: rm.overflow });
    ok('reduced motion: reveal items still visible immediately', rm.revealVisible);
    ok('reduced motion: solutions autoplay is off (no toggle rendered, progress bar never runs)', rm.solPlay === false && rm.solProgress === false, { play: rm.solPlay, progress: rm.solProgress });
    const st = rm.styles;
    const noTrans = (v) => parseFloat(v) <= 0.001;
    ok('reduced motion: title highlight / parallax / footer hairline are static', st['#gioi-thieu .section-title em']['background-image'] === 'none' && st['.hero__blob--blue'].transform === 'none' && st['.about__ring'].transform === 'none' && st['.products__glow'].transform === 'none' && st['.footer__brand'].transform === 'none' && (rm.footerBar.transform === 'none' || rm.footerBar.transform === 'matrix(1, 0, 0, 1, 0, 0)') && noTrans(rm.footerBar.transition), { em: st['#gioi-thieu .section-title em'], blob: st['.hero__blob--blue'], ring: st['.about__ring'], glow: st['.products__glow'], bar: rm.footerBar });
    ok('reduced motion: solutions decor/parallax are static and the gallery/poster/info/tabs are visible with no keyframes', st['.solutions__corr'].transform === 'none' && st['#giai-phap .sol-gallery']['animation-name'] === 'none' && st['#giai-phap .sol-gallery'].opacity === '1' && st['#giai-phap .sol-gallery'].transform === 'none' && st['#giai-phap .sol-gallery'].filter === 'none' && st['#giai-phap .sol-poster__mat']['animation-name'] === 'none' && st['#giai-phap .sol-poster__mat'].opacity === '1' && st['#giai-phap .sol-poster__mat'].transform === 'none' && st['#giai-phap .sol-info__title']['animation-name'] === 'none' && st['#giai-phap .sol-info__title'].opacity === '1' && st['#giai-phap .sol-info__title'].transform === 'none' && st['#giai-phap .sol-metric']['animation-name'] === 'none' && st['#giai-phap .sol-metric'].opacity === '1' && st['#giai-phap .sol-progress__bar']['animation-name'] === 'none', { corr: st['.solutions__corr'], gallery: st['#giai-phap .sol-gallery'], poster: st['#giai-phap .sol-poster__mat'], title: st['#giai-phap .sol-info__title'], metric: st['#giai-phap .sol-metric'], bar: st['#giai-phap .sol-progress__bar'] });
    {
      const enc = st['.contact__corr'].transform;
      const m = mat(enc);
      ok('reduced motion: contact corrugation keeps only its static -8deg tilt (no parallax offset)', m && same(m.a, Math.cos(-8 * Math.PI / 180), 0.01) && same(m.b, Math.sin(-8 * Math.PI / 180), 0.01) && Math.abs(m.f) < 0.01, enc);
    }
    ok('reduced motion: decorative strokes visible with no dash/transition', st['.mark-swash path']['stroke-dashoffset'] === '0px' && st['.mark-swash path']['stroke-dasharray'] === 'none' && st['.about__corr path']['stroke-dashoffset'] === '0px' && st['.about__corr path']['stroke-dasharray'] === 'none' && noTrans(st['.about__corr path']['transition-duration']), { swash: st['.mark-swash path'], corr: st['.about__corr path'] });
    {
      const sel = ['#gioi-thieu .kicker__num', '#gioi-thieu .pillar__num', '#san-pham .product-card__media img', '#thanh-vien .map-cluster--north', '#tin-tuc .news-feature__media img', '#tin-tuc .news-tag--float', '#tin-tuc .news-link__media img', '#lien-he .contact-method__icon', '.stat__label'];
      const bad = sel.filter((s) => !(st[s]['animation-name'] === 'none' && st[s].opacity === '1' && st[s].transform === 'none'));
      ok('reduced motion: accent entrance elements have no animation and are fully visible/static', bad.length === 0, bad.map((s) => ({ s, v: st[s] })));
    }

    /* Scrolling under reduced motion still does not start any FX */
    for (const sel of ['#gioi-thieu', '#san-pham', '#giai-phap', '#thanh-vien', '#tin-tuc', '#lien-he', '.footer']) {
      await scrollInstant(page, sel);
      await page.waitForTimeout(260);
    }
    const rmScroll = await page.evaluate(() => {
      const cs = (sel, pseudo) => getComputedStyle(document.querySelector(sel), pseudo || undefined);
      const bar = cs('.footer', '::before');
      const anims = [...document.querySelectorAll('#san-pham .product-card__media img, #tin-tuc .news-feature__media img, #lien-he .contact-method__icon, #gioi-thieu .pillar__num, #giai-phap .sol-poster__mat, #giai-phap .sol-info__title, #giai-phap .sol-metric, #giai-phap .sol-progress__bar, .footer__brand')].filter((el) => getComputedStyle(el).animationName !== 'none');
      return {
        fxOn: document.documentElement.classList.contains('fx-on'),
        strokes: document.querySelectorAll('.fx-stroke').length,
        inview: document.querySelectorAll('.is-inview').length,
        animCount: anims.length,
        solutionsIndex: [...document.querySelectorAll('#giai-phap .sol-tab')].findIndex((t) => t.getAttribute('aria-selected') === 'true'),
        barTransform: bar.transform,
        glow: cs('.products__glow').transform,
        ring: cs('.about__ring').transform,
        emBg: cs('#gioi-thieu .section-title em').backgroundColor + '|' + cs('#gioi-thieu .section-title em').backgroundImage,
        corrDash: cs('#lien-he .contact__corr path').strokeDashoffset,
        imgOk: [...document.querySelectorAll('#san-pham .product-card__media img, #tin-tuc .news-feature__media img')].every((el) => getComputedStyle(el).opacity === '1' && getComputedStyle(el).transform === 'none'),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });
    ok('reduced motion: scrolling through all sections starts no FX, content stays static/visible, no overflow', !rmScroll.fxOn && rmScroll.strokes === 0 && rmScroll.inview === 0 && rmScroll.animCount === 0 && rmScroll.solutionsIndex === 0 && rmScroll.barTransform === 'none' && rmScroll.glow === 'none' && rmScroll.ring === 'none' && rmScroll.emBg.endsWith('|none') && rmScroll.corrDash === '0px' && rmScroll.imgOk && rmScroll.overflow === 0, rmScroll);
    ok('reduced motion: no console/page/request errors', errors.length === 0, errors);

    await ctx.close();
  }

  await browser.close();
  console.log(`\nSCROLL_FX RESULT pass=${pass} fail=${fail}`);
})().catch((err) => { console.error('FATAL', err); process.exit(1); });
