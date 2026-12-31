const { chromium } = require('playwright-core');
const { waitReady } = require('./test-helpers.js');

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const page = await context.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('reqfailed: ' + r.url()));
  const url = require('./test-url.js');
  await page.goto(url, { waitUntil: 'load' });
  await waitReady(page);
  // Let initial font/image layout + first reveal batch settle before sweeping.
  await page.waitForTimeout(1600);
  let pass = 0;
  const ok = (name, cond, extra) => {
    if (cond) { pass++; console.log('PASS', name); }
    else { console.log('FAIL', name, extra || ''); process.exitCode = 1; }
  };

  // Scroll progressively to trigger lazy load + reveals + counters.
  // Force instant scrolling for this programmatic sweep: CSS smooth scrolling
  // lets queued jumps coalesce, which can skip whole sections between frames.
  await page.evaluate(async () => {
    const root = document.documentElement;
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const step = Math.max(300, window.innerHeight * 0.6);
    for (let y = 0; y < root.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 130));
    }
    window.scrollTo(0, root.scrollHeight);
    await new Promise(r => setTimeout(r, 1800));
    root.style.scrollBehavior = prevBehavior;
  });
  // Second, finer pass: anything the coarse sweep jumped over gets its own
  // moment in the viewport so IntersectionObserver can deliver.
  await page.evaluate(async () => {
    const root = document.documentElement;
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    for (const el of document.querySelectorAll('[data-reveal]:not(.is-revealed)')) {
      el.scrollIntoView({ block: 'center' });
      await new Promise(r => setTimeout(r, 260));
    }
    await new Promise(r => setTimeout(r, 900));
    root.style.scrollBehavior = prevBehavior;
  });
  const imgs = await page.evaluate(() => ({
    total: document.images.length,
    broken: [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src')),
    counts: [...document.querySelectorAll('[data-count]')].map(s => s.textContent),
    revealed: document.querySelectorAll('[data-reveal].is-revealed').length,
    revealTotal: document.querySelectorAll('[data-reveal]').length
  }));
  ok('all images loaded (' + imgs.total + ')', imgs.broken.length === 0, JSON.stringify(imgs.broken));
  ok('counters final 25/7/270/150', imgs.counts.join(',') === '25,7,270,150', imgs.counts.join(','));
  ok('all reveal items revealed', imgs.revealed === imgs.revealTotal, imgs.revealed + '/' + imgs.revealTotal);

  // Home shows a slim preview (1 featured product per category, flat grid) + a CTA to the full catalogue
  const preview = await page.evaluate(() => ({
    mode: document.querySelector('#san-pham').dataset.mode,
    items: document.querySelectorAll('#productGrid .product-item').length,
    cats: [...document.querySelectorAll('#productGrid .product-item')].map(el => el.dataset.category),
    groups: document.querySelectorAll('#productGrid .product-group').length,
    fullLink: document.querySelector('#san-pham .products__foot a[href="/san-pham"]')?.textContent.trim()
  }));
  ok('home product section is a 4-card preview (1 per category) with a link to the full catalogue', preview.mode === 'preview' && preview.items === 4 && preview.groups === 0 && preview.cats.join(',') === 'rsc,wrap,special,flute' && !!preview.fullLink, JSON.stringify(preview));
  // Product modal also works from the home preview cards
  await page.locator('#san-pham [data-open-product]').first().scrollIntoViewIfNeeded();
  await page.locator('#san-pham [data-open-product]').first().click();
  await page.waitForFunction(() => { const i = document.querySelector('#pmImg'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 4000 }).catch(() => {});
  let hst = await page.evaluate(() => ({
    open: document.querySelector('#productModal').classList.contains('is-open'),
    title: document.querySelector('#pmTitle').textContent,
    img: document.querySelector('#pmImg').naturalWidth,
    locked: document.body.classList.contains('no-scroll')
  }));
  ok('home preview card opens product modal with content + image', hst.open && !!hst.title && hst.img > 0 && hst.locked, JSON.stringify(hst));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(350);
  // Home product card quote CTA leaves for /lien-he?quote=<key> (form lives only on /lien-he)
  await page.locator('#san-pham [data-open-product]').first().click();
  await page.waitForTimeout(400);
  await page.locator('#pmQuote').click();
  await page.waitForFunction(() => location.pathname === '/lien-he' && document.documentElement.dataset.appReady === 'true', null, { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(700);
  hst = await page.evaluate(() => ({
    path: location.pathname + location.search,
    modalOpen: document.querySelector('#productModal').classList.contains('is-open'),
    locked: document.body.classList.contains('no-scroll'),
    need: document.querySelector('#cfNeed')?.value,
    msg: document.querySelector('#cfMessage')?.value || '',
    formHidden: document.querySelector('#contactForm')?.hidden
  }));
  ok('home quote CTA navigates to /lien-he with prefilled need/message', hst.path === '/lien-he' && !hst.modalOpen && !hst.locked && hst.need === 'Báo giá sản phẩm' && hst.msg.length > 0 && !hst.formHidden, JSON.stringify(hst));
  await page.goto(url, { waitUntil: 'load' });
  await waitReady(page);
  await page.waitForTimeout(600);

  // Full catalogue lives on /san-pham: filters, heavy product modal, quote flow
  const pp = await context.newPage();
  pp.on('console', m => { if (m.type() === 'error') errors.push('san-pham console: ' + m.text()); });
  pp.on('pageerror', e => errors.push('san-pham pageerror: ' + e.message));
  pp.on('requestfailed', r => errors.push('san-pham reqfailed: ' + r.url()));
  await pp.goto(new URL('/san-pham', url).href, { waitUntil: 'load' });
  await waitReady(pp);
  await pp.waitForTimeout(900);

  // Products filter
  await pp.locator('[data-filter="rsc"]').click();
  let vis = await pp.evaluate(() => [...document.querySelectorAll('#productGrid .product-item')].filter(i => !i.hidden).map(i => i.dataset.category));
  ok('filter RSC shows 12 rsc products', vis.length === 12 && vis.every(c => c === 'rsc'), JSON.stringify(vis));
  await pp.locator('[data-filter="flute"]').click();
  vis = await pp.evaluate(() => [...document.querySelectorAll('#productGrid .product-item')].filter(i => !i.hidden).map(i => i.dataset.category));
  ok('filter flute shows 8 flute products', vis.length === 8 && vis.every(c => c === 'flute'), JSON.stringify(vis));
  await pp.locator('[data-filter="all"]').click();
  vis = await pp.evaluate(() => [...document.querySelectorAll('#productGrid .product-item')].filter(i => !i.hidden).length);
  ok('filter all shows 44', vis === 44, String(vis));

  // Product modal
  const heavyBtn = pp.locator('[data-open-product="heavy"]').first();
  await heavyBtn.scrollIntoViewIfNeeded();
  await heavyBtn.click();
  await pp.waitForTimeout(450);
  await pp.waitForFunction(() => { const i = document.querySelector('#pmImg'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 4000 }).catch(() => {});
  let st = await pp.evaluate(() => ({
    open: document.querySelector('#productModal').classList.contains('is-open'),
    aria: document.querySelector('#productModal').getAttribute('aria-hidden'),
    title: document.querySelector('#pmTitle').textContent,
    cat: document.querySelector('#pmCat').textContent,
    locked: document.body.classList.contains('no-scroll'),
    activeIn: document.querySelector('#productModal').contains(document.activeElement),
    points: document.querySelectorAll('#pmPoints li').length,
    apps: document.querySelectorAll('#pmApps span').length,
    img: document.querySelector('#pmImg').naturalWidth
  }));
  ok('product modal opens on heavy', st.open && st.aria === 'false' && st.title === 'Pallet carton chịu lực' && st.cat === 'Các sản phẩm Chuyên dụng khác', JSON.stringify(st));
  ok('product modal content filled + img loaded', st.points === 3 && st.apps === 4 && st.img > 0, JSON.stringify(st));
  ok('body locked + focus moves inside modal', st.locked && st.activeIn, JSON.stringify(st));
  await pp.keyboard.press('Escape');
  await pp.waitForTimeout(350);
  st = await pp.evaluate(() => ({
    open: document.querySelector('#productModal').classList.contains('is-open'),
    aria: document.querySelector('#productModal').getAttribute('aria-hidden'),
    locked: document.body.classList.contains('no-scroll'),
    focusOnTrigger: document.activeElement === document.querySelector('.product-card[data-open-product="heavy"]')
  }));
  ok('Escape closes product modal, unlocks, restores focus', !st.open && st.aria === 'true' && !st.locked && st.focusOnTrigger, JSON.stringify(st));

  // Quote prefill
  await pp.evaluate(() => window.scrollTo(0, 0));
  await pp.locator('[data-open-product="rsc"]').first().click();
  await pp.waitForTimeout(400);
  await pp.locator('#pmQuote').click();
  await pp.waitForFunction(() => document.documentElement.dataset.appReady === 'true' && location.pathname === '/lien-he', null, { timeout: 12000 }).catch(() => {});
  await pp.waitForTimeout(900);
  st = await pp.evaluate(() => ({
    path: location.pathname + location.search,
    modalOpen: document.querySelector('#productModal').classList.contains('is-open'),
    need: document.querySelector('#cfNeed').value,
    msg: document.querySelector('#cfMessage').value,
    locked: document.body.classList.contains('no-scroll'),
    formHidden: document.querySelector('#contactForm').hidden,
    successHidden: document.querySelector('#formSuccess').hidden,
    activeId: document.activeElement && document.activeElement.id,
    contactTop: Math.round(document.querySelector('#lien-he').getBoundingClientRect().top),
    toast: document.querySelector('#toast').classList.contains('is-visible')
  }));
  ok('quote CTA closes modal, prefills need+message, navigates to /lien-he', st.path === '/lien-he' && !st.modalOpen && !st.locked && st.need === 'Báo giá sản phẩm' && st.msg.includes('Thùng carton RSC') && !st.formHidden && st.successHidden, JSON.stringify(st));
  ok('quote CTA arrival shows toast and moves focus to the new page content', st.toast && st.activeId === 'main' && st.contactTop >= 0 && st.contactTop < 400, JSON.stringify(st));
  await pp.close();

  // About modal
  await page.locator('.btn-play').click();
  await page.waitForTimeout(520);
  st = await page.evaluate(() => ({
    open: document.querySelector('#aboutModal').classList.contains('is-open'),
    aria: document.querySelector('#aboutModal').getAttribute('aria-hidden'),
    items: document.querySelectorAll('#aboutModal .timeline li').length,
    activeIn: document.querySelector('#aboutModal').contains(document.activeElement),
    locked: document.body.classList.contains('no-scroll')
  }));
  ok('about modal opens with 8 timeline milestones', st.open && st.aria === 'false' && st.items === 8 && st.activeIn && st.locked, JSON.stringify(st));
  await page.keyboard.press('Shift+Tab');
  const trap = await page.evaluate(() => document.querySelector('#aboutModal').contains(document.activeElement));
  ok('focus trap keeps Shift+Tab inside about modal', trap);
  await page.locator('#aboutModal .modal__close').click();
  await page.waitForTimeout(350);
  st = await page.evaluate(() => ({
    open: document.querySelector('#aboutModal').classList.contains('is-open'),
    locked: document.body.classList.contains('no-scroll'),
    focusPlay: document.activeElement === document.querySelector('.btn-play')
  }));
  ok('close button closes about modal and restores focus', !st.open && !st.locked && st.focusPlay, JSON.stringify(st));

  // Members directory + filters live on /thanh-vien (home only has the teaser)
  const memPage = await context.newPage();
  memPage.on('console', m => { if (m.type() === 'error') errors.push('thanh-vien console: ' + m.text()); });
  memPage.on('pageerror', e => errors.push('thanh-vien pageerror: ' + e.message));
  await memPage.goto(new URL('/thanh-vien', url).href, { waitUntil: 'load' });
  await waitReady(memPage);
  await memPage.waitForTimeout(700);
  await memPage.locator('#thanh-vien').scrollIntoViewIfNeeded();
  await memPage.locator('[data-region-filter="north"]').click();
  await memPage.waitForTimeout(250);
  let mem = await memPage.evaluate(() => ({
    vis: [...document.querySelectorAll('#memberGrid .member-card')].filter(c => !c.hidden).map(c => c.dataset.region),
    activeTab: document.querySelector('.member-tab.is-active').dataset.regionFilter,
    dimDots: [...document.querySelectorAll('.map-dot.is-dim')].map(d => d.dataset.region),
    clusterDim: [...document.querySelectorAll('.map-cluster.is-dim')].map(c => c.dataset.regionJump)
  }));
  ok('north tab filters 4 north cards + dims south dots + south cluster', mem.vis.length === 4 && mem.vis.every(r => r === 'north') && mem.activeTab === 'north' && mem.dimDots.length === 4 && mem.dimDots.every(r => r === 'south') && mem.clusterDim.join(',') === 'south', JSON.stringify(mem));
  await memPage.locator('.map-cluster--south').click();
  await memPage.waitForTimeout(700);
  mem = await memPage.evaluate(() => ({
    vis: [...document.querySelectorAll('#memberGrid .member-card')].filter(c => !c.hidden).map(c => c.dataset.region),
    activeTab: document.querySelector('.member-tab.is-active')?.dataset.regionFilter,
    dimDots: [...document.querySelectorAll('.map-dot.is-dim')].map(d => d.dataset.region),
    clusterDim: [...document.querySelectorAll('.map-cluster.is-dim')].map(c => c.dataset.regionJump),
    gridTop: Math.round(document.querySelector('#memberGrid').getBoundingClientRect().top)
  }));
  ok('south map cluster filters 4 south cards + dims north dots', mem.vis.length === 4 && mem.vis.every(r => r === 'south') && mem.activeTab === 'south' && mem.dimDots.length === 4 && mem.dimDots.every(r => r === 'north') && mem.clusterDim.join(',') === 'north', JSON.stringify(mem));
  ok('map cluster scrolls member list near top', mem.gridTop > 0 && mem.gridTop < 300, String(mem.gridTop));
  await memPage.locator('[data-region-filter="all"]').click();
  await memPage.waitForTimeout(200);
  await memPage.close();

  // News modals: open as a compact summary, then "Xem chi tiết" reveals the full
  // article (body + quote + source) in place so it can be read inside the modal.
  for (const [key, titlePart, linkPart, minQuote] of [
    ['anniversary', 'Lễ kỷ niệm 25 năm', 'le-ky-niem-25-nam', 1],
    ['safety', 'Cuộc họp Cán bộ an toàn OAP', 'cuoc-hop-can-bo-an-toan-oap', 0],
    ['trip', 'Hành trình gắn kết', 'hanh-trinh-gan-ket-company-trip-2025', 1]
  ]) {
    await page.locator('[data-open-news="' + key + '"]').first().click();
    await page.waitForTimeout(450);
    // Focus is moved into the dialog on a short timer after paint; wait for it
    // so a busy frame can never turn this into a timing flake.
    await page.waitForFunction(() => document.querySelector('#newsModal').contains(document.activeElement), null, { timeout: 1500 }).catch(() => {});
    st = await page.evaluate(() => ({
      open: document.querySelector('#newsModal').classList.contains('is-open'),
      title: document.querySelector('#nmTitle').textContent,
      teaser: (document.querySelector('#nmTeaser').textContent || '').trim().length,
      teaserHidden: document.querySelector('#nmTeaser').hidden,
      fullHidden: document.querySelector('#nmFull').hidden,
      more: document.querySelector('#nmMoreLabel').textContent.trim(),
      expanded: document.querySelector('#nmMore').getAttribute('aria-expanded'),
      img: document.querySelector('#nmImg').naturalWidth,
      activeIn: document.querySelector('#newsModal').contains(document.activeElement),
      active: (document.activeElement && (document.activeElement.id || document.activeElement.className || document.activeElement.tagName)) || 'none',
      locked: document.body.classList.contains('no-scroll')
    }));
    ok('news modal ' + key + ' opens as a summary (teaser + Xem chi tiết, full body hidden)', st.open && st.title.includes(titlePart) && st.teaser > 40 && !st.teaserHidden && st.fullHidden && st.more === 'Xem chi tiết' && st.expanded === 'false' && st.img > 0 && st.activeIn && st.locked, JSON.stringify(st));
    await page.locator('#nmMore').click();
    await page.waitForTimeout(500);
    await page.waitForFunction(() => document.querySelector('#newsModal').contains(document.activeElement), null, { timeout: 1500 }).catch(() => {});
    st = await page.evaluate(() => {
      const c = document.querySelector('#nmContent');
      return {
        open: document.querySelector('#newsModal').classList.contains('is-open'),
        title: document.querySelector('#nmTitle').textContent,
        teaserHidden: document.querySelector('#nmTeaser').hidden,
        fullHidden: document.querySelector('#nmFull').hidden,
        more: document.querySelector('#nmMoreLabel').textContent.trim(),
        expanded: document.querySelector('#nmMore').getAttribute('aria-expanded'),
        paras: document.querySelectorAll('#nmBody p').length,
        quote: document.querySelectorAll('#nmBody blockquote').length,
        link: document.querySelector('#nmSource').href,
        img: document.querySelector('#nmImg').naturalWidth,
        activeIn: document.querySelector('#newsModal').contains(document.activeElement),
        focus: document.activeElement && document.activeElement.id,
        scrollTop: Math.round(c.scrollTop),
        barShown: getComputedStyle(document.querySelector('.nm__progress')).opacity !== '0',
        locked: document.body.classList.contains('no-scroll')
      };
    });
    ok('news modal ' + key + ': Xem chi tiết shows the full article + source, focus moves to the article', st.open && st.title.includes(titlePart) && st.more === 'Thu gọn' && st.expanded === 'true' && !st.fullHidden && st.teaserHidden && st.paras >= 3 && st.quote >= minQuote && st.link.includes(linkPart) && st.link.startsWith('https://ojitex.com.vn/') && st.img > 0 && st.activeIn && st.focus === 'nmContent' && st.scrollTop === 0 && st.barShown && st.locked, JSON.stringify(st));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // "Thu gọn" folds the article back to its summary without closing the modal.
  await page.locator('[data-open-news="anniversary"]').first().click();
  await page.waitForTimeout(400);
  await page.locator('#nmMore').click();
  await page.waitForTimeout(700);
  await page.locator('#nmMore').click();
  await page.waitForTimeout(500);
  const folded = await page.evaluate(() => ({
    open: document.querySelector('#newsModal').classList.contains('is-open'),
    more: document.querySelector('#nmMoreLabel').textContent.trim(),
    expanded: document.querySelector('#nmMore').getAttribute('aria-expanded'),
    fullHidden: document.querySelector('#nmFull').hidden,
    teaserHidden: document.querySelector('#nmTeaser').hidden,
    focus: document.activeElement && document.activeElement.id,
    barOpacity: getComputedStyle(document.querySelector('.nm__progress')).opacity
  }));
  ok('news modal: Thu gọn returns to the summary, keeps the modal open and resets the progress bar', folded.open && folded.more === 'Xem chi tiết' && folded.expanded === 'false' && folded.fullHidden && !folded.teaserHidden && folded.focus === 'nmContent' && folded.barOpacity === '0', JSON.stringify(folded));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // Contact form lives on /lien-he (home shows only the CTA band)
  const cpage = await context.newPage();
  cpage.on('console', m => { if (m.type() === 'error') errors.push('lien-he console: ' + m.text()); });
  cpage.on('pageerror', e => errors.push('lien-he pageerror: ' + e.message));
  await cpage.goto(new URL('/lien-he', url).href, { waitUntil: 'load' });
  await waitReady(cpage);
  await cpage.waitForTimeout(700);

  await cpage.locator('#lien-he').scrollIntoViewIfNeeded();
  await cpage.evaluate(() => {
    document.querySelector('#contactForm').hidden = false;
    document.querySelector('#formSuccess').hidden = true;
    document.querySelector('#contactForm').reset();
  });
  await cpage.locator('#contactForm button[type="submit"]').click();
  await cpage.waitForTimeout(700);
  st = await cpage.evaluate(() => ({
    errors: {
      name: document.querySelector('#errName').textContent,
      email: document.querySelector('#errEmail').textContent,
      need: document.querySelector('#errNeed').textContent,
      message: document.querySelector('#errMessage').textContent,
      phone: document.querySelector('#errPhone').textContent,
      consent: document.querySelector('#errConsent').textContent
    },
    activeId: document.activeElement && document.activeElement.id,
    toastErr: document.querySelector('#toast').classList.contains('is-error') && document.querySelector('#toast').classList.contains('is-visible'),
    invalidCount: document.querySelectorAll('[aria-invalid="true"]').length
  }));
  ok('blank form shows 4 required errors + no phone/consent errors', st.errors.name && st.errors.email && st.errors.need && st.errors.message && !st.errors.phone && !st.errors.consent && st.invalidCount === 4, JSON.stringify(st));
  ok('invalid form focuses first invalid field with error toast', st.activeId === 'cfName' && st.toastErr, JSON.stringify(st));

  // invalid email + short message + bad phone
  await cpage.fill('#cfName', 'Nguyễn Văn An');
  await cpage.fill('#cfEmail', 'an@bad');
  await cpage.fill('#cfPhone', '123');
  await cpage.selectOption('#cfNeed', 'Báo giá sản phẩm');
  await cpage.fill('#cfMessage', 'Ngắn');
  await cpage.locator('#contactForm button[type="submit"]').click();
  await cpage.waitForTimeout(600);
  st = await cpage.evaluate(() => ({
    errors: {
      name: document.querySelector('#errName').textContent,
      email: document.querySelector('#errEmail').textContent,
      phone: document.querySelector('#errPhone').textContent,
      message: document.querySelector('#errMessage').textContent
    },
    activeId: document.activeElement && document.activeElement.id
  }));
  ok('format validation catches email/phone/message', !st.errors.name && st.errors.email && st.errors.phone && st.errors.message && st.activeId === 'cfEmail', JSON.stringify(st));

  // valid submit
  await cpage.fill('#cfEmail', 'an@congty.vn');
  await cpage.fill('#cfPhone', '0912 345 678');
  await cpage.fill('#cfMessage', 'Tôi cần báo giá 5.000 thùng carton RSC in 2 màu, giao tại Đồng Nai trong tháng tới.');
  await cpage.locator('#contactForm button[type="submit"]').click();
  await cpage.waitForTimeout(150);
  const loading = await cpage.evaluate(() => ({
    disabled: document.querySelector('#contactForm button[type="submit"]').disabled,
    txt: document.querySelector('#contactForm button[type="submit"]').textContent.trim()
  }));
  ok('submit shows loading state', loading.disabled && loading.txt.includes('Đang gửi'), JSON.stringify(loading));
  await cpage.waitForTimeout(1100);
  st = await cpage.evaluate(() => ({
    formHidden: document.querySelector('#contactForm').hidden,
    successHidden: document.querySelector('#formSuccess').hidden,
    name: document.querySelector('#successName').textContent,
    need: document.querySelector('#successNeed').textContent,
    email: document.querySelector('#successEmail').textContent,
    toast: document.querySelector('#toast').classList.contains('is-visible') && !document.querySelector('#toast').classList.contains('is-error'),
    btnRestored: !document.querySelector('#contactForm button[type="submit"]').disabled && document.querySelector('#contactForm button[type="submit"]').textContent.includes('Gửi yêu cầu tư vấn')
  }));
  ok('valid submit shows success summary + toast + restores button', !st.successHidden && st.formHidden && st.name === 'An' && st.need === 'Báo giá sản phẩm' && st.email === 'an@congty.vn' && st.toast && st.btnRestored, JSON.stringify(st));

  // reset form
  await cpage.locator('#resetForm').click();
  await cpage.waitForTimeout(600);
  st = await cpage.evaluate(() => ({
    formHidden: document.querySelector('#contactForm').hidden,
    successHidden: document.querySelector('#formSuccess').hidden,
    name: document.querySelector('#cfName').value,
    msg: document.querySelector('#cfMessage').value,
    activeId: document.activeElement && document.activeElement.id
  }));
  ok('reset restores empty form + focuses name', !st.formHidden && st.successHidden && st.name === '' && st.msg === '' && st.activeId === 'cfName', JSON.stringify(st));
  await cpage.close();

  // Scroll spy + header + back to top
  await page.evaluate(() => document.querySelector('#tin-tuc').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await page.waitForTimeout(500);
  st = await page.evaluate(() => ({
    active: [...document.querySelectorAll('.nav-link.is-active')].map(a => a.dataset.nav),
    headerScrolled: document.querySelector('#siteHeader').classList.contains('is-scrolled'),
    topVisible: document.querySelector('#backToTop').classList.contains('is-visible')
  }));
  ok('scrollspy marks Tin tức + header state + back-to-top', st.active.join(',') === 'tin-tuc' && st.headerScrolled && st.topVisible, JSON.stringify(st));
  await page.locator('#backToTop').click();
  await page.waitForTimeout(1800);
  st = await page.evaluate(() => ({
    y: Math.round(window.scrollY),
    active: [...document.querySelectorAll('.nav-link.is-active')].map(a => a.dataset.nav),
    topVisible: document.querySelector('#backToTop').classList.contains('is-visible')
  }));
  ok('back-to-top scrolls to top & resets scrollspy', st.y === 0 && st.active.join(',') === 'trang-chu' && !st.topVisible, JSON.stringify(st));

  console.log('DESKTOP_DONE pass=' + pass + ' errors=' + JSON.stringify(errors));
  await context.close();

  // ================= MOBILE =================
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const mp = await mctx.newPage();
  const merrors = [];
  mp.on('console', m => { if (m.type() === 'error') merrors.push('console: ' + m.text()); });
  mp.on('pageerror', e => merrors.push('pageerror: ' + e.message));
  mp.on('requestfailed', r => merrors.push('reqfailed: ' + r.url()));
  await mp.goto(url, { waitUntil: 'load' });
  await waitReady(mp);
  await mp.waitForTimeout(500);
  st = await mp.evaluate(() => ({
    navDisplay: getComputedStyle(document.querySelector('.main-nav')).display,
    toggleDisplay: getComputedStyle(document.querySelector('#menuToggle')).display,
    ctaDisplay: getComputedStyle(document.querySelector('.header-cta')).display
  }));
  ok('mobile: desktop nav hidden, toggle visible, header CTA hidden', st.navDisplay === 'none' && st.toggleDisplay !== 'none' && st.ctaDisplay === 'none', JSON.stringify(st));

  await mp.locator('#menuToggle').click();
  await mp.waitForTimeout(550);
  st = await mp.evaluate(() => ({
    open: document.querySelector('#mobileMenu').classList.contains('is-open'),
    hidden: document.querySelector('#mobileMenu').getAttribute('aria-hidden'),
    expanded: document.querySelector('#menuToggle').getAttribute('aria-expanded'),
    locked: document.body.classList.contains('no-scroll'),
    activeIn: document.querySelector('#mobileMenu').contains(document.activeElement),
    activeClass: document.activeElement && document.activeElement.className
  }));
  ok('mobile menu opens, locks scroll, moves focus inside', st.open && st.hidden === 'false' && st.expanded === 'true' && st.locked && st.activeIn, JSON.stringify(st));
  for (let i = 0; i < 15; i++) await mp.keyboard.press('Tab');
  const mtrap = await mp.evaluate(() => document.querySelector('#mobileMenu').contains(document.activeElement));
  ok('mobile menu focus trap holds after many Tabs', mtrap);
  await mp.keyboard.press('Escape');
  await mp.waitForTimeout(400);
  st = await mp.evaluate(() => ({
    open: document.querySelector('#mobileMenu').classList.contains('is-open'),
    hidden: document.querySelector('#mobileMenu').getAttribute('aria-hidden'),
    expanded: document.querySelector('#menuToggle').getAttribute('aria-expanded'),
    locked: document.body.classList.contains('no-scroll'),
    focusToggle: document.activeElement === document.querySelector('#menuToggle')
  }));
  ok('mobile menu Escape closes, unlocks, restores focus', !st.open && st.hidden === 'true' && st.expanded === 'false' && !st.locked && st.focusToggle, JSON.stringify(st));

  await mp.locator('#menuToggle').click();
  await mp.waitForTimeout(550);
  await mp.locator('#mobileMenu a[href="/san-pham"]').first().click();
  await mp.waitForFunction(() => location.pathname === '/san-pham' && document.documentElement.dataset.appReady === 'true', null, { timeout: 12000 }).catch(() => {});
  await mp.waitForTimeout(500);
  st = await mp.evaluate(() => ({
    open: document.querySelector('#mobileMenu').classList.contains('is-open'),
    hidden: document.querySelector('#mobileMenu').getAttribute('aria-hidden'),
    locked: document.body.classList.contains('no-scroll'),
    path: location.pathname + location.search,
    mode: document.querySelector('#san-pham')?.dataset.mode,
    cards: document.querySelectorAll('#productGrid .product-item').length,
    y: Math.round(window.scrollY),
    top: Math.round(document.querySelector('#san-pham').getBoundingClientRect().top)
  }));
  ok('mobile menu "Sản phẩm" closes menu and opens full /san-pham catalogue', !st.open && st.hidden === 'true' && !st.locked && st.path === '/san-pham' && st.mode === 'full' && st.cards === 44 && st.y <= 2 && st.top > 0 && st.top < 400, JSON.stringify(st));

  // mobile product modal (full catalogue has every product, including "heavy")
  await mp.locator('.product-card[data-open-product="heavy"]').scrollIntoViewIfNeeded();
  await mp.locator('.product-card[data-open-product="heavy"]').click();
  await mp.waitForTimeout(450);
  st = await mp.evaluate(() => {
    const d = document.querySelector('#productModal .modal__dialog');
    const r = d.getBoundingClientRect();
    return {
      open: document.querySelector('#productModal').classList.contains('is-open'),
      h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom), vh: window.innerHeight,
      scrollH: d.scrollHeight, clientH: d.clientHeight,
      activeIn: document.querySelector('#productModal').contains(document.activeElement)
    };
  });
  ok('mobile product modal fits viewport & is scrollable if tall', st.open && st.top >= 0 && st.bottom <= st.vh && st.activeIn, JSON.stringify(st));
  await mp.screenshot({ path: 'preview/shot-mobile-productmodal.png' });
  await mp.keyboard.press('Escape');
  await mp.waitForTimeout(350);

  // Overflow check across viewports
  const widths = [320, 360, 375, 390, 414, 440, 480, 540, 600, 700, 760, 820, 900, 920, 960, 1024, 1080, 1100, 1180, 1280, 1440, 1920];
  const ctxCheck = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const cp = await ctxCheck.newPage();
  await cp.goto(url, { waitUntil: 'load' });
  await waitReady(cp);
  for (const w of widths) {
    await cp.setViewportSize({ width: w, height: w < 700 ? 844 : 900 });
    await cp.waitForTimeout(140);
    const r = await cp.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const bad = [];
      document.querySelectorAll('body *').forEach(el => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return;
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && (rect.right > vw + 1 || rect.left < -1)) {
          let p = el.parentElement, clipped = false;
          while (p && p !== document.body) {
            const pcs = getComputedStyle(p);
            const pr = p.getBoundingClientRect();
            if (/(hidden|clip|auto|scroll)/.test(pcs.overflowX) && pr.right <= vw + 1 && pr.left >= -1) { clipped = true; break; }
            p = p.parentElement;
          }
          if (!clipped) bad.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + String(el.className).split(' ').slice(0, 2).join('.')) + ' [' + Math.round(rect.left) + ',' + Math.round(rect.right) + ']');
        }
      });
      return { vw, sw: document.documentElement.scrollWidth, bsw: document.body.scrollWidth, bad: bad.slice(0, 8) };
    });
    ok('no horizontal overflow @' + w, r.sw <= r.vw && r.bsw <= r.vw, JSON.stringify(r));
    if (r.bad.length) console.log('  potential unclipped overflow @' + w + ':', r.bad.join(' | '));
  }
  await ctxCheck.close();

  console.log('MOBILE_DONE errors=' + JSON.stringify(merrors));
  console.log('ALL_ERRORS=' + JSON.stringify(errors.concat(merrors)));
  await browser.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
