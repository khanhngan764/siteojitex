/* End-to-end coverage for the standalone URL pages (/gioi-thieu, /san-pham,
   /thanh-vien, /tin-tuc, /lien-he), the 404 fallback, lazy sections, mobile
   overflow/drawer navigation and the simulated contact form. */
const { chromium } = require('playwright-core');
const { chromePath, waitReady } = require('./test-helpers.js');
const URL = require('./test-url.js');
const BASE = URL.replace(/\/$/, '');

const results = [];
function ok(name, pass, detail) {
  results.push({ name, pass: !!pass, detail });
  console.log((pass ? 'PASS' : 'FAIL') + '  ' + name + (pass || detail === undefined ? '' : '  :: ' + JSON.stringify(detail)));
}

async function open(browser, path, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1440, height: 960 }, reducedMotion: opts.reducedMotion || 'no-preference' });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push('PAGEERROR ' + e.message));
  const resp = await page.goto(BASE + path, { waitUntil: 'load' });
  await waitReady(page);
  await page.waitForTimeout(opts.settle ?? 450);
  return { ctx, page, resp, consoleErrors };
}

async function audit(page, label) {
  const r = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
    const dupIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    const anchors = [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href'));
    const badAnchors = anchors.filter((href) => href !== '#' && !document.getElementById(href.slice(1)));
    const imgsNoAlt = [...document.querySelectorAll('img')].filter((img) => !img.hasAttribute('alt')).length;
    const overflow = document.documentElement.scrollWidth - window.innerWidth;
    const h1s = [...document.querySelectorAll('h1')].map((h) => h.textContent.trim().slice(0, 60));
    const header = document.querySelector('.site-header');
    const footer = document.querySelector('.footer');
    return { dupIds, badAnchors, imgsNoAlt, overflow, h1s, header: !!header, footer: !!footer, title: document.title, lang: document.documentElement.lang };
  });
  ok(`${label}: no duplicate ids`, r.dupIds.length === 0, r.dupIds);
  ok(`${label}: no dead internal anchors`, r.badAnchors.length === 0, r.badAnchors);
  ok(`${label}: all imgs have alt`, r.imgsNoAlt === 0, r.imgsNoAlt);
  ok(`${label}: no horizontal overflow`, r.overflow <= 0, r.overflow);
  ok(`${label}: exactly one h1`, r.h1s.length === 1, r.h1s);
  ok(`${label}: header + footer`, r.header && r.footer);
  return r;
}

async function sectionIds(page) {
  return page.evaluate(() => [...document.querySelectorAll('main section[id]')].map((s) => s.id));
}

async function navState(page) {
  return page.evaluate(() => ({
    active: [...document.querySelectorAll('.nav-link.is-active')].map((a) => a.getAttribute('data-nav')),
    current: [...document.querySelectorAll('.nav-link[aria-current]')].map((a) => a.getAttribute('data-nav') + '=' + a.getAttribute('aria-current')),
    hrefs: [...document.querySelectorAll('.nav-link')].map((a) => a.getAttribute('href')),
    cta: document.querySelector('.header-cta').getAttribute('href'),
    brand: document.querySelector('.site-header .brand').getAttribute('href'),
    footerLinks: [...document.querySelectorAll('.footer__col a')].slice(0, 6).map((a) => a.getAttribute('href'))
  }));
}

async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = 600;
  for (let y = 0; y <= h; y += step) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

async function aboutDeck(page) {
  return page.evaluate(() => {
    const visual = document.querySelector('#gioi-thieu .about__visual');
    const deck = visual ? visual.querySelector('#aboutCarousel') : null;
    const slides = deck ? [...deck.querySelectorAll('.about-slide')] : [];
    const imgs = slides.flatMap((s) => [...s.querySelectorAll('img')]);
    const ownIds = ['aboutCarousel', 'aboutStage', 'aboutPrev', 'aboutNext', 'aboutToggle', 'aboutCurrent', 'aboutTabs', 'aboutAnnouncer'];
    const tourIds = ['ojitexCarousel', 'tourFrame', 'tourPrev', 'tourNext', 'tourToggle', 'tourCurrent', 'tourDock'].filter((id) => document.getElementById(id));
    return {
      section: !!deck && deck.closest('#gioi-thieu') !== null,
      slides: slides.length,
      imgs: imgs.filter((i) => i.getAttribute('alt') && /\.(webp|png|jpe?g)$/i.test(i.getAttribute('src') || '')).length,
      distinctImgs: new Set(imgs.map((i) => i.getAttribute('src'))).size,
      ownIds: ownIds.every((id) => {
        const el = document.getElementById(id);
        return !!el && !!visual && visual.contains(el) && !el.closest('#ojitexCarousel');
      }),
      foreignIds: [...(visual ? visual.querySelectorAll('[id]') : [])].filter((el) => /^(tour|ojitex)/.test(el.id)).map((el) => el.id),
      tourIds: tourIds.length,
      tourSlides: document.querySelectorAll('#ojitexCarousel .tour-slide').length
    };
  });
}

async function lazyState(page) {
  return page.evaluate(() => [...document.querySelectorAll('main section[id]')].map((s) => ({
    id: s.id,
    state: s.dataset.lazyState || null,
    loading: s.classList.contains('is-lazy-loading'),
    loaded: s.classList.contains('is-lazy-loaded'),
    loader: !!s.querySelector(':scope > .section-lazy')
  })));
}

(async () => {
  const browser = await chromium.launch({ executablePath: chromePath() });

  /* ---------- HOME (streamlined overview) ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/');
    const ids = await sectionIds(page);
    ok('home: all sections present (no tour)', JSON.stringify(ids) === JSON.stringify(['trang-chu', 'gioi-thieu', 'san-pham', 'giai-phap', 'thanh-vien', 'tin-tuc', 'lien-he']), ids);
    const nav = await navState(page);
    ok('home: 6 nav items; Trang chủ + Giới thiệu are in-page anchors, Sản phẩm opens full catalogue', JSON.stringify(nav.hrefs) === JSON.stringify(['#trang-chu', '#gioi-thieu', '/san-pham', '#thanh-vien', '#tin-tuc', '#lien-he']), nav.hrefs);
    ok('home: nav labels start with Trang chủ / Giới thiệu', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.nav-link')].map((a) => a.textContent.trim().replace(/\s+/g, ' ')))) === JSON.stringify(['Trang chủ', 'Giới thiệu', 'Sản phẩm', 'Thành viên', 'Tin tức', 'Liên hệ']));
    ok('home: Trang chủ is active (spy) and aria-current true', JSON.stringify(nav.active) === '["trang-chu"]' && nav.current.includes('trang-chu=true'), nav);
    ok('home: About submenu is bound to Giới thiệu (item 02)', await page.evaluate(() => {
      const item = document.querySelector('.nav-link[data-nav="gioi-thieu"]')?.closest('.nav-item');
      return !!item && item.classList.contains('nav-item--has-sub') && item.querySelectorAll('.nav-submenu a').length === 5;
    }));
    ok('home: header CTA is anchor', nav.cta === '#lien-he', nav.cta);
    ok('home: footer links open standalone pages incl. home', JSON.stringify(nav.footerLinks) === JSON.stringify(['/', '/gioi-thieu', '/san-pham', '/thanh-vien', '/tin-tuc', '/lien-he']), nav.footerLinks);
    ok('home: footer "Về đầu trang" links to #trang-chu (no data-scroll-top)', await page.evaluate(() => {
      const a = document.querySelector('.footer__bottom a');
      return !!a && a.getAttribute('href') === '#trang-chu' && !a.hasAttribute('data-scroll-top');
    }));
    await audit(page, 'home');
    const preview = await page.evaluate(() => {
      const sec = document.querySelector('#san-pham');
      return {
        mode: sec.dataset.mode,
        items: sec.querySelectorAll('.product-item').length,
        cats: [...sec.querySelectorAll('.product-item')].map((el) => el.dataset.category),
        groups: sec.querySelectorAll('.product-group').length,
        pills: sec.querySelectorAll('.filters a').length,
        more: sec.querySelectorAll('.product-group__more').length,
        footLinks: [...sec.querySelectorAll('.products__foot a')].map((a) => a.getAttribute('href'))
      };
    });
    ok('home: product section is a 4-product preview (one per category, catalogue order)', preview.mode === 'preview' && preview.items === 4 && preview.groups === 0 && JSON.stringify(preview.cats) === JSON.stringify(['rsc', 'wrap', 'special', 'flute']), preview);
    ok('home: product preview drops pills/CTA tiles and keeps 1 main CTA + 1 secondary link', preview.pills === 0 && preview.more === 0 && JSON.stringify(preview.footLinks) === JSON.stringify(['/san-pham', '#lien-he']), preview);
    const solutions = await page.evaluate(() => {
      const sec = document.querySelector('#giai-phap');
      const imgs = [...sec.querySelectorAll('.sol-poster__mat img, .sol-tab__thumb img')];
      return {
        posters: sec.querySelectorAll('.sol-tab').length,
        tabs: sec.querySelectorAll('[role="tab"]').length,
        selected: sec.querySelectorAll('.sol-tab[aria-selected="true"]').length,
        title: sec.querySelector('.sol-info__title')?.textContent.replace(/\s+/g, ' ').trim(),
        poster: sec.querySelector('.sol-poster__mat img')?.getAttribute('src'),
        panelLinked: sec.querySelector('[role="tabpanel"]')?.getAttribute('aria-labelledby') === sec.querySelector('.sol-tab[aria-selected="true"]')?.id,
        posterCount: sec.querySelectorAll('.sol-poster__mat img').length,
        thumbs: sec.querySelectorAll('.sol-tab__thumb img').length,
        imgs: imgs.length === 7,
        alts: imgs.every((img) => img.hasAttribute('alt') && /\.webp$/.test(img.getAttribute('src') || '')),
        srcset: /easy-display\.webp$/.test(sec.querySelector('.sol-poster__mat img')?.getAttribute('src') || '') && /-800\.webp 800w/.test(sec.querySelector('.sol-poster__mat img')?.getAttribute('srcset') || ''),
        play: sec.querySelector('.sol-play')?.getAttribute('aria-pressed'),
        cta: sec.querySelector('.sol-actions .btn')?.textContent.trim(),
        link: sec.querySelector('.sol-actions .link-arrow')?.getAttribute('href')
      };
    });
    ok('home: solutions gallery renders 6 poster tabs + linked tabpanel + first poster', solutions.posters === 6 && solutions.tabs === 6 && solutions.selected === 1 && solutions.posterCount === 1 && solutions.thumbs === 6 && solutions.title === 'Dễ trưng bày' && /easy-display\.webp$/.test(solutions.poster || '') && solutions.panelLinked && solutions.alts && solutions.srcset, solutions);
    ok('home: solutions webp assets wired (poster srcset + 6 thumbs), autoplay toggle + lightbox CTA + /lien-he link', solutions.imgs && solutions.play === 'true' && /Xem poster/.test(solutions.cta || '') && solutions.link === '/lien-he', solutions);
    // solutions: tab switches poster/info, lightbox traps focus, arrows browse, Escape closes + syncs the gallery
    await page.locator('#sol-tab-multi-mode-display').click();
    await page.waitForTimeout(300);
    const solSwitch = await page.evaluate(() => {
      const sec = document.querySelector('#giai-phap');
      return {
        title: sec.querySelector('.sol-info__title')?.textContent.replace(/\s+/g, ' ').trim(),
        poster: sec.querySelector('.sol-poster__mat img')?.getAttribute('src'),
        award: sec.querySelector('.sol-award')?.textContent.trim() || '',
        selected: sec.querySelector('.sol-tab[aria-selected="true"]')?.id,
        roving: [...sec.querySelectorAll('.sol-tab')].map((t) => t.tabIndex).join(',')
      };
    });
    ok('home: solutions tab switches the active poster/info (P01 award note, roving tabindex)', solSwitch.title === 'Đa chế độ trưng bày' && /multi-mode-display\.webp$/.test(solSwitch.poster || '') && /Japan Packaging Contest 2023/.test(solSwitch.award) && solSwitch.selected === 'sol-tab-multi-mode-display' && solSwitch.roving === '-1,-1,-1,-1,-1,0', solSwitch);
    await page.locator('#giai-phap .sol-actions .btn').click();
    await page.waitForTimeout(600);
    const lbOpen = await page.evaluate(() => {
      const dlg = document.querySelector('.sol-lightbox__dialog');
      return {
        open: !!dlg && !!document.querySelector('.sol-lightbox.is-open'),
        role: dlg?.getAttribute('role'),
        modal: dlg?.getAttribute('aria-modal'),
        labelled: dlg?.getAttribute('aria-labelledby') === 'solLbTitle',
        title: document.getElementById('solLbTitle')?.textContent.replace(/\s+/g, ' ').trim(),
        focusInside: !!document.activeElement?.closest('.sol-lightbox__dialog'),
        locked: document.body.classList.contains('no-scroll'),
        portal: document.querySelector('.sol-lightbox')?.parentElement === document.body
      };
    });
    ok('home: solutions lightbox opens as body-level modal dialog with focus inside', lbOpen.open && lbOpen.role === 'dialog' && lbOpen.modal === 'true' && lbOpen.labelled && lbOpen.title === 'Đa chế độ trưng bày' && lbOpen.focusInside && lbOpen.locked && lbOpen.portal, lbOpen);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    const lbNext = await page.evaluate(() => document.getElementById('solLbTitle')?.textContent.replace(/\s+/g, ' ').trim());
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    const lbClosed = await page.evaluate(() => ({
      open: !!document.querySelector('.sol-lightbox'),
      locked: document.body.classList.contains('no-scroll'),
      title: document.querySelector('.sol-info__title')?.textContent.replace(/\s+/g, ' ').trim(),
      selected: document.querySelector('.sol-tab[aria-selected="true"]')?.id,
      focus: document.activeElement?.id || document.activeElement?.className || ''
    }));
    ok('home: solutions lightbox ArrowRight browses posters; Escape closes, syncs the gallery and restores focus', lbNext === 'Dễ trưng bày' && !lbClosed.open && !lbClosed.locked && lbClosed.title === 'Dễ trưng bày' && lbClosed.selected === 'sol-tab-easy-display' && /sol-tab/.test(lbClosed.focus), { lbNext, lbClosed });
    const about = await aboutDeck(page);
    ok('home: about carousel has 5 real photos + own ids, no tour carousel on home', about.section && about.slides === 5 && about.imgs === 5 && about.distinctImgs === 5 && about.ownIds && about.foreignIds.length === 0 && about.tourIds === 0 && about.tourSlides === 0, about);
    const compact = await page.evaluate(() => {
      const sec = document.querySelector('#gioi-thieu');
      return {
        compact: sec.classList.contains('about--compact'),
        text: sec.querySelectorAll('.about__text').length,
        values: sec.querySelectorAll('.values, .values__chips').length,
        pillars: [...sec.querySelectorAll('.pillar p')].map((p) => p.textContent),
        bodyText: document.body.innerText
      };
    });
    ok('home: About is compact (no long story / core-values chips; pillars stay)', compact.compact && compact.text === 0 && compact.values === 0 && compact.pillars.length === 3, compact);
    ok('home: network figures reconciled (no "gần sàng" typo, 09-point wording)', !compact.bodyText.includes('gần sàng') && /09 điểm/.test(compact.pillars[2]) && /07 nhà máy gợn sóng/.test(compact.pillars[2]) && /01 chi nhánh/.test(compact.pillars[2]), compact.pillars[2]);
    const teaser = await page.evaluate(() => {
      const sec = document.querySelector('#thanh-vien');
      return {
        teaser: sec.classList.contains('members--teaser'),
        cards: sec.querySelectorAll('.member-card').length,
        grid: !!sec.querySelector('#memberGrid'),
        tabs: sec.querySelectorAll('.member-tab').length,
        dots: sec.querySelectorAll('.map-dot').length,
        clusters: [...sec.querySelectorAll('.map-cluster')].map((el) => el.tagName + ':' + el.getAttribute('href')),
        legend: [...sec.querySelectorAll('.map-card__legend div')].map((d) => d.textContent.replace(/\s+/g, ' ').trim()),
        total: sec.querySelector('.map-card__total')?.textContent.replace(/\s+/g, ' ').trim(),
        hint: sec.querySelector('.map-card__hint')?.textContent.replace(/\s+/g, ' ').trim(),
        actions: [...sec.querySelectorAll('.members__actions a')].map((a) => a.getAttribute('href'))
      };
    });
    ok('home: Members is a teaser (map + 2 linked clusters + counts, no cards/tabs)', teaser.teaser && teaser.cards === 0 && !teaser.grid && teaser.tabs === 0 && teaser.dots === 8 && JSON.stringify(teaser.clusters) === JSON.stringify(['A:/thanh-vien', 'A:/thanh-vien']), teaser);
    ok('home: legend totals 09 points (07 + 01 + 01) and explains the 8 cards + Central branch', /^09\s*điểm/.test(teaser.total || '') && /08 cơ sở thành viên/.test(teaser.hint || '') && /chi nhánh phân phối miền Trung/i.test(teaser.hint || '') && JSON.stringify(teaser.actions) === JSON.stringify(['/thanh-vien', '/lien-he']), teaser);
    const news = await page.evaluate(() => {
      const sec = document.querySelector('#tin-tuc');
      const all = sec.querySelector('.news__all');
      return {
        preview: sec.classList.contains('news--preview'),
        feature: sec.querySelectorAll('.news-feature').length,
        links: sec.querySelectorAll('.news-link').length,
        sideCards: sec.querySelectorAll('.news-card').length,
        allHref: all?.getAttribute('href'),
        allTarget: all?.getAttribute('target'),
        allIcon: all?.querySelector('use')?.getAttribute('href'),
        openers: [...sec.querySelectorAll('[data-open-news]')].map((b) => b.getAttribute('data-open-news'))
      };
    });
    ok('home: News = 1 featured article + 2 compact links (no full side cards)', news.preview && news.feature === 1 && news.links === 2 && news.sideCards === 0, news);
    ok('home: "Xem tất cả tin tức" is an internal /tin-tuc link (no target/up-right icon)', news.allHref === '/tin-tuc' && !news.allTarget && news.allIcon === '#i-arrow' && news.openers.includes('anniversary'), news);
    const contact = await page.evaluate(() => {
      const sec = document.querySelector('#lien-he');
      return {
        band: sec.classList.contains('contact--band'),
        form: !!sec.querySelector('#contactForm'),
        methods: [...sec.querySelectorAll('.contact-method')].map((a) => a.getAttribute('href')),
        cta: sec.querySelector('.contact__band-actions .btn')?.getAttribute('href')
      };
    });
    ok('home: Contact is a compact CTA band (hotline + email + /lien-he button, no form)', contact.band && !contact.form && JSON.stringify(contact.methods) === JSON.stringify(['tel:02513835800', 'mailto:info@ojitex.com.vn']) && contact.cta === '/lien-he', contact);
    const r = await page.evaluate(() => ({
      title: document.title,
      active: [...document.querySelectorAll('.nav-link.is-active')].map((a) => a.getAttribute('data-nav'))
    }));
    console.log('  home title:', r.title, '| active:', r.active);
    ok('home: no console errors', consoleErrors.length === 0, consoleErrors);
    // menu "Sản phẩm" opens the complete /san-pham catalogue (44 cards)
    await page.locator('.nav-link[data-nav="san-pham"]').click();
    await page.waitForURL('**/san-pham', { timeout: 10000 }).catch(() => {});
    await waitReady(page);
    await page.waitForTimeout(350);
    const afterClick = await page.evaluate(() => ({
      path: location.pathname,
      search: location.search,
      y: Math.round(window.scrollY),
      mode: document.querySelector('#san-pham')?.dataset.mode,
      cards: document.querySelectorAll('#productGrid .product-item').length,
      active: [...document.querySelectorAll('.nav-link.is-active')].map((a) => a.dataset.nav)
    }));
    ok('home: product menu opens full /san-pham catalogue (44 cards)', afterClick.path === '/san-pham' && afterClick.search === '' && afterClick.mode === 'full' && afterClick.cards === 44 && afterClick.active.join(',') === 'san-pham', afterClick);
    await ctx.close();
  }

  /* ---------- /gioi-thieu ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/gioi-thieu');
    const ids = await sectionIds(page);
    ok('/gioi-thieu: sections', JSON.stringify(ids) === JSON.stringify(['trang-chu', 'gioi-thieu', 'khoanh-khac']), ids);
    const nav = await navState(page);
    ok('/gioi-thieu: active nav gioi-thieu', JSON.stringify(nav.active) === '["gioi-thieu"]', nav.active);
    ok('/gioi-thieu: aria-current page', nav.current.includes('gioi-thieu=page'), nav.current);
    ok('/gioi-thieu: nav hrefs standalone (Trang chủ -> /)', JSON.stringify(nav.hrefs) === JSON.stringify(['/', '/gioi-thieu', '/san-pham', '/thanh-vien', '/tin-tuc', '/lien-he']), nav.hrefs);
    ok('/gioi-thieu: cta /lien-he', nav.cta === '/lien-he', nav.cta);
    ok('/gioi-thieu: brand /', nav.brand === '/', nav.brand);
    ok('/gioi-thieu: standalone keeps full About (story + chips) and full tour', await page.evaluate(() => !!document.querySelector('#gioi-thieu .about__text') && document.querySelectorAll('#gioi-thieu .values__chips span').length === 6 && !!document.getElementById('khoanh-khac')));
    const netCopy = await page.evaluate(() => ({
      pillar: [...document.querySelectorAll('#gioi-thieu .pillar p')].map((p) => p.textContent)[2],
      text: document.body.innerText
    }));
    ok('/gioi-thieu: network copy fixed (gợn sóng, 09 points)', !netCopy.text.includes('gần sàng') && /09 điểm/.test(netCopy.pillar) && /07 nhà máy gợn sóng/.test(netCopy.pillar) && /01 chi nhánh phân phối miền Trung/.test(netCopy.pillar), netCopy.pillar);
    const r = await audit(page, '/gioi-thieu');
    ok('/gioi-thieu: title', r.title.includes('Giới thiệu'), r.title);
    const stats = await page.evaluate(() => ({ counters: document.querySelectorAll('[data-count]').length, slides: document.querySelectorAll('.tour-slide').length }));
    ok('/gioi-thieu: stats + carousel rendered', stats.counters === 4 && stats.slides === 6, stats);
    const about = await aboutDeck(page);
    ok('/gioi-thieu: about carousel has 5 real photos + own ids, tour carousel untouched', about.section && about.slides === 5 && about.imgs === 5 && about.distinctImgs === 5 && about.ownIds && about.foreignIds.length === 0 && about.tourIds === 7 && about.tourSlides === 6, about);
    // lazy on About + Tour
    const before = await lazyState(page);
    console.log('  lazy before scroll:', JSON.stringify(before));
    await scrollThrough(page);
    const after = await lazyState(page);
    console.log('  lazy after scroll:', JSON.stringify(after));
    ok('/gioi-thieu: lazy sections end loaded', after.filter((s) => s.id !== 'trang-chu').every((s) => s.state === 'loaded'), after);
    ok('/gioi-thieu: hero has no lazy loader', after.find((s) => s.id === 'trang-chu').loader === false, after[0]);
    // carousel autoplay toggles? ensure no runtime error already checked via console
    ok('/gioi-thieu: no console errors', consoleErrors.length === 0, consoleErrors);
    await ctx.close();
  }

  /* ---------- /san-pham ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/san-pham');
    const ids = await sectionIds(page);
    ok('/san-pham: only section', JSON.stringify(ids) === JSON.stringify(['san-pham']), ids);
    const nav = await navState(page);
    ok('/san-pham: active nav', JSON.stringify(nav.active) === '["san-pham"]', nav.active);
    ok('/san-pham: aria-current page', nav.current.includes('san-pham=page'), nav.current);
    const r = await audit(page, '/san-pham');
    ok('/san-pham: title', r.title.includes('Sản phẩm'), r.title);
    const cards = await page.locator('#productGrid .product-item').count();
    ok('/san-pham: 44 product cards in 4 categories', cards === 44, cards);
    const groups = await page.evaluate(() => [...document.querySelectorAll('#productGrid .product-group')].map((g) => g.dataset.group + ':' + g.querySelectorAll('.product-item').length + ':' + g.querySelector('h3').textContent.trim()));
    ok('/san-pham: category groups match source order/names', groups.length === 4 && groups[0] === 'rsc:12:Sản phẩm in Công nghệ cao RSC' && groups[1] === 'wrap:8:Wrap around carton' && groups[2] === 'special:16:Các sản phẩm Chuyên dụng khác' && groups[3] === 'flute:8:Các loại tấm sóng', groups);
    // filter
    await page.locator('.filter-btn[data-filter="rsc"]').click();
    await page.waitForTimeout(250);
    const filtered = await page.evaluate(() => ({
      visible: [...document.querySelectorAll('#productGrid .product-item')].filter((el) => !el.hidden).length,
      groups: [...document.querySelectorAll('#productGrid .product-group')].filter((el) => !el.hidden).map((el) => el.dataset.group)
    }));
    ok('/san-pham: RSC filter shows only its 12 products', filtered.visible === 12 && filtered.groups.join(',') === 'rsc', filtered);
    await page.locator('.filter-btn[data-filter="all"]').click();
    await page.waitForTimeout(200);
    // product modal
    await page.locator('#productGrid [data-open-product="rsc"]').click();
    await page.waitForTimeout(450);
    const modal = await page.evaluate(() => ({
      open: document.querySelector('#productModal').classList.contains('is-open'),
      title: document.querySelector('#pmTitle').textContent,
      product: document.querySelector('#productModal').dataset.product,
      bodyLock: document.body.classList.contains('no-scroll')
    }));
    ok('/san-pham: product modal opens', modal.open && modal.product === 'rsc' && modal.bodyLock, modal);
    await page.locator('#productModal .modal__close').click();
    await page.waitForTimeout(350);
    // lazy
    await scrollThrough(page);
    const after = await lazyState(page);
    ok('/san-pham: lazy loaded', after[0].state === 'loaded', after);
    // product modal -> quote -> lands on /lien-he with prefill
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('#productGrid [data-open-product="display"]').click();
    await page.waitForTimeout(400);
    await page.locator('#pmQuote').click();
    await page.waitForURL('**/lien-he**', { timeout: 10000 }).catch(() => {});
    await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true', null, { timeout: 20000 });
    await page.waitForTimeout(500);
    const quote = await page.evaluate(() => ({
      path: location.pathname + location.search,
      need: document.querySelector('#cfNeed')?.value,
      msg: document.querySelector('#cfMessage')?.value,
      toast: document.querySelector('#toast')?.classList.contains('is-visible')
    }));
    ok('/san-pham: pmQuote navigates to /lien-he and prefills', quote.path === '/lien-he' && quote.need === 'Báo giá sản phẩm' && /Easy Display/.test(quote.msg || '') && quote.toast, quote);
    ok('/san-pham: no console errors', consoleErrors.length === 0, consoleErrors);
    await ctx.close();
  }

  /* ---------- /san-pham?category=wrap deep link ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/san-pham?category=wrap');
    const deep = await page.evaluate(() => ({
      mode: document.querySelector('#san-pham').dataset.mode,
      cards: document.querySelectorAll('#productGrid .product-item').length,
      visible: [...document.querySelectorAll('#productGrid .product-item')].filter((el) => !el.hidden).length,
      groups: [...document.querySelectorAll('#productGrid .product-group')].filter((el) => !el.hidden).map((el) => el.dataset.group),
      active: document.querySelector('.filter-btn.is-active')?.dataset.filter,
      pressed: document.querySelector('.filter-btn[data-filter="wrap"]')?.getAttribute('aria-pressed')
    }));
    ok('/san-pham?category=wrap: full catalogue opens pre-filtered', deep.mode === 'full' && deep.cards === 44 && deep.visible === 8 && deep.groups.join(',') === 'wrap' && deep.active === 'wrap' && deep.pressed === 'true', deep);
    await page.locator('.filter-btn[data-filter="all"]').click();
    await page.waitForTimeout(300);
    const cleared = await page.evaluate(() => ({
      path: location.pathname + location.search,
      visible: [...document.querySelectorAll('#productGrid .product-item')].filter((el) => !el.hidden).length,
      active: document.querySelector('.filter-btn.is-active')?.dataset.filter
    }));
    ok('/san-pham?category=wrap: picking "Tất cả" clears the query and shows all 44', cleared.path === '/san-pham' && cleared.visible === 44 && cleared.active === 'all', cleared);
    ok('/san-pham?category=wrap: no console errors', consoleErrors.length === 0, consoleErrors);
    await ctx.close();
  }

  /* ---------- /thanh-vien ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/thanh-vien');
    const ids = await sectionIds(page);
    ok('/thanh-vien: only section', JSON.stringify(ids) === JSON.stringify(['thanh-vien']), ids);
    const nav = await navState(page);
    ok('/thanh-vien: active nav', JSON.stringify(nav.active) === '["thanh-vien"]', nav.active);
    await audit(page, '/thanh-vien');
    const cards = await page.locator('#memberGrid .member-card').count();
    ok('/thanh-vien: 8 member cards', cards === 8, cards);
    await page.locator('.member-tab[data-region-filter="north"]').click();
    await page.waitForTimeout(250);
    const visible = await page.evaluate(() => [...document.querySelectorAll('#memberGrid .member-card')].filter((el) => !el.hidden).map((el) => el.getAttribute('data-region')));
    ok('/thanh-vien: north filter shows the 4 northern plants', visible.length === 4 && visible.every((x) => x === 'north'), visible);
    await page.locator('.member-tab[data-region-filter="all"]').click();
    await scrollThrough(page);
    const after = await lazyState(page);
    ok('/thanh-vien: lazy loaded', after[0].state === 'loaded', after);
    ok('/thanh-vien: no console errors', consoleErrors.length === 0, consoleErrors);
    await ctx.close();
  }

  /* ---------- /tin-tuc ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/tin-tuc');
    const ids = await sectionIds(page);
    ok('/tin-tuc: only section', JSON.stringify(ids) === JSON.stringify(['tin-tuc']), ids);
    const nav = await navState(page);
    ok('/tin-tuc: active nav', JSON.stringify(nav.active) === '["tin-tuc"]', nav.active);
    await audit(page, '/tin-tuc');
    await page.locator('[data-open-news]').first().click();
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => ({
      open: document.querySelector('#newsModal').classList.contains('is-open'),
      title: document.querySelector('#nmTitle').textContent.slice(0, 20),
      more: document.querySelector('#nmMoreLabel').textContent.trim(),
      expanded: document.querySelector('#nmMore').getAttribute('aria-expanded'),
      fullHidden: document.querySelector('#nmFull').hidden,
      teaser: (document.querySelector('#nmTeaser').textContent || '').trim().length,
      teaserHidden: document.querySelector('#nmTeaser').hidden,
      bodyParas: document.querySelectorAll('#nmBody p').length,
      oldLink: !!document.querySelector('#nmLink')
    }));
    ok('/tin-tuc: news modal opens as a summary with "Xem chi tiết" (no outbound CTA)', m.open && m.title.length > 0 && m.more === 'Xem chi tiết' && m.expanded === 'false' && m.fullHidden && m.teaser > 40 && !m.teaserHidden && m.bodyParas >= 3 && !m.oldLink, m);
    await page.locator('#nmMore').click();
    await page.waitForTimeout(900);
    const mFull = await page.evaluate(() => {
      const c = document.querySelector('#nmContent');
      return {
        more: document.querySelector('#nmMoreLabel').textContent.trim(),
        expanded: document.querySelector('#nmMore').getAttribute('aria-expanded'),
        fullHidden: document.querySelector('#nmFull').hidden,
        teaserHidden: document.querySelector('#nmTeaser').hidden,
        paras: document.querySelectorAll('#nmBody p').length,
        quotes: document.querySelectorAll('#nmBody blockquote').length,
        fullMark: document.querySelector('#nmFullMark').textContent.trim(),
        source: document.querySelector('#nmSource').href,
        sourceLabel: document.querySelector('#nmSourcePrefix').textContent.trim(),
        focus: document.activeElement && document.activeElement.id,
        scrollTop: Math.round(c.scrollTop),
        expandedClass: document.querySelector('#newsModal').classList.contains('is-expanded'),
        progressShown: getComputedStyle(document.querySelector('.nm__progress')).opacity !== '0',
        fullOpacity: getComputedStyle(document.querySelector('#nmFull')).opacity,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });
    ok('/tin-tuc: "Xem chi tiết" reveals the full article (body, quote, source) inside the modal', mFull.more === 'Thu gọn' && mFull.expanded === 'true' && !mFull.fullHidden && mFull.teaserHidden && mFull.paras >= 3 && mFull.quotes >= 1 && mFull.fullMark === 'Bài viết đầy đủ' && mFull.source === 'https://ojitex.com.vn/vn/le-ky-niem-25-nam-hoat-dong-hanh-trinh-1-phan-4-the-ky-kien-tao-gia-tri.html' && mFull.sourceLabel === 'Nguồn:' && mFull.focus === 'nmContent' && mFull.scrollTop === 0 && mFull.expandedClass && mFull.progressShown && mFull.fullOpacity === '1' && mFull.overflow === 0, mFull);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await scrollThrough(page);
    const after = await lazyState(page);
    ok('/tin-tuc: lazy loaded', after[0].state === 'loaded', after);
    ok('/tin-tuc: no console errors', consoleErrors.length === 0, consoleErrors);
    await ctx.close();
  }

  /* ---------- /lien-he + form ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/lien-he');
    const ids = await sectionIds(page);
    ok('/lien-he: only section', JSON.stringify(ids) === JSON.stringify(['lien-he']), ids);
    const nav = await navState(page);
    ok('/lien-he: active nav', JSON.stringify(nav.active) === '["lien-he"]', nav.active);
    const r = await audit(page, '/lien-he');
    ok('/lien-he: title', r.title.includes('Liên hệ'), r.title);
    // invalid submit
    await page.locator('#contactForm button[type="submit"]').click();
    await page.waitForTimeout(450);
    const invalid = await page.evaluate(() => ({
      active: document.activeElement && document.activeElement.id,
      err: document.querySelector('#errName').textContent,
      toastErr: document.querySelector('#toast').classList.contains('is-error')
    }));
    ok('/lien-he: invalid form validation', invalid.active === 'cfName' && invalid.err.length > 0 && invalid.toastErr, invalid);
    // valid submit
    await page.fill('#cfName', 'Nguyễn Văn An');
    await page.fill('#cfEmail', 'an@congty.vn');
    await page.fill('#cfPhone', '0912345678');
    await page.selectOption('#cfNeed', { index: 1 });
    await page.fill('#cfMessage', 'Tôi muốn nhận báo giá thùng carton RSC cho nhà máy.');
    await page.check('#cfConsent');
    await page.locator('#contactForm button[type="submit"]').click();
    await page.waitForSelector('#formSuccess:not([hidden])', { timeout: 6000 });
    const success = await page.evaluate(() => ({
      name: document.querySelector('#successName').textContent,
      email: document.querySelector('#successEmail').textContent,
      formHidden: document.querySelector('#contactForm').hidden,
      toast: document.querySelector('#toast').classList.contains('is-visible')
    }));
    ok('/lien-he: simulated submit success', success.name === 'An' && success.email === 'an@congty.vn' && success.formHidden && success.toast, success);
    await page.locator('#resetForm').click();
    await page.waitForTimeout(300);
    const reset = await page.evaluate(() => ({ formHidden: document.querySelector('#contactForm').hidden, successHidden: document.querySelector('#formSuccess').hidden }));
    ok('/lien-he: reset shows form again', !reset.formHidden && reset.successHidden, reset);
    await scrollThrough(page);
    const after = await lazyState(page);
    ok('/lien-he: lazy loaded', after[0].state === 'loaded', after);
    ok('/lien-he: no console errors', consoleErrors.length === 0, consoleErrors);
    await ctx.close();
  }

  /* ---------- /lien-he?quote=display direct ---------- */
  {
    const { ctx, page } = await open(browser, '/lien-he?quote=display');
    await page.waitForTimeout(300);
    const q = await page.evaluate(() => ({
      path: location.pathname + location.search,
      need: document.querySelector('#cfNeed').value,
      msg: document.querySelector('#cfMessage').value,
      toast: document.querySelector('#toastMsg').textContent
    }));
    ok('?quote prefill cleans URL and fills fields', q.path === '/lien-he' && q.need === 'Báo giá sản phẩm' && /Easy Display/.test(q.msg) && /Easy Display/.test(q.toast), q);
    await ctx.close();
  }

  /* ---------- 404 + variants ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/khong-ton-tai');
    const r = await page.evaluate(() => ({
      title: document.title,
      active: document.querySelectorAll('.nav-link.is-active').length,
      missing: !!document.querySelector('.page-missing'),
      status: document.querySelector('h1')?.textContent.trim(),
      hrefs: [...document.querySelectorAll('.nav-link')].map((a) => a.getAttribute('href'))
    }));
    ok('404: renders fallback, no active nav, standalone hrefs (Trang chủ -> /)', r.missing && r.active === 0 && r.hrefs[0] === '/' && JSON.stringify(r.hrefs) === JSON.stringify(['/', '/gioi-thieu', '/san-pham', '/thanh-vien', '/tin-tuc', '/lien-he']) && r.title.includes('Không tìm thấy'), r);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(browser, '/san-pham/');
    const r = await page.evaluate(() => ({ ids: [...document.querySelectorAll('main section[id]')].map((s) => s.id), page: document.querySelector('[data-page]')?.getAttribute('data-page') }));
    ok('/san-pham/ trailing slash resolves', JSON.stringify(r.ids) === '["san-pham"]' && r.page === 'san-pham', r);
    await ctx.close();
  }

  /* ---------- Reduced motion on standalone ---------- */
  {
    const { ctx, page, consoleErrors } = await open(browser, '/thanh-vien', { reducedMotion: 'reduce' });
    const lazy = await lazyState(page);
    ok('RM /thanh-vien: no skeleton nodes, state loaded', lazy[0].state === 'loaded' && lazy[0].loader === false, lazy);
    ok('RM /thanh-vien: no console errors', consoleErrors.length === 0, consoleErrors);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(browser, '/gioi-thieu', { reducedMotion: 'reduce' });
    const lazy = await lazyState(page);
    ok('RM /gioi-thieu: no skeleton nodes, loaded', lazy.filter((s) => s.id !== 'trang-chu').every((s) => s.state === 'loaded' && s.loader === false), lazy);
    /* The trailing "+" lives in its own span, so [data-count] holds the bare number. */
    const numbers = await page.evaluate(() => [...document.querySelectorAll('[data-count]')].map((e) => e.textContent.trim()));
    ok('RM /gioi-thieu: stats show final numbers immediately', JSON.stringify(numbers) === '["25","7","270","150"]', numbers);
    await ctx.close();
  }

  /* ---------- Mobile widths: overflow + drawer navigation ---------- */
  for (const path of ['/', '/gioi-thieu', '/san-pham', '/thanh-vien', '/tin-tuc', '/lien-he']) {
    const { ctx, page, consoleErrors } = await open(browser, path, { viewport: { width: 390, height: 844 } });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(`mobile ${path}: no horizontal overflow`, overflow <= 1, overflow);
    const drawerOpen = await page.evaluate(() => {
      document.querySelector('#menuToggle').click();
      return true;
    });
    await page.waitForTimeout(350);
    const drawer = await page.evaluate((p) => ({
      open: document.querySelector('#mobileMenu').classList.contains('is-open'),
      hrefs: [...document.querySelectorAll('.mobile-nav a')].map((a) => a.getAttribute('href')),
      current: [...document.querySelectorAll('.mobile-nav a[aria-current]')].map((a) => a.getAttribute('aria-current')),
      isHome: p === '/'
    }), path);
    const aboutSubs = ['/gioi-thieu', '/gioi-thieu?muc=lich-su-hinh-thanh', '/gioi-thieu?muc=su-menh-tam-nhin', '/gioi-thieu?muc=gia-tri-cot-loi', '/gioi-thieu?muc=chung-nhan'];
    if (path === '/') {
      ok('mobile home: drawer starts with 01 Trang chủ + 02 Giới thiệu, then anchors + /san-pham', JSON.stringify(drawer.hrefs) === JSON.stringify(['#trang-chu', '#gioi-thieu', ...aboutSubs, '/san-pham', '#thanh-vien', '#tin-tuc', '#lien-he']), drawer);
      ok('mobile home: numbered items 01–06 in order', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#mobileMenu .mobile-nav__link')].map((a) => a.textContent.trim().replace(/\s+/g, ' ').split(' ').slice(0, 3).join(' ')))) === JSON.stringify(['01 Trang chủ', '02 Giới thiệu', '03 Sản phẩm', '04 Thành viên', '05 Tin tức', '06 Liên hệ']));
      ok('mobile home: Trang chủ marked current', JSON.stringify(drawer.current) === '["true"]', drawer.current);
    } else {
      ok(`mobile ${path}: drawer links to standalone pages (Trang chủ -> /, Giới thiệu -> /gioi-thieu)`, JSON.stringify(drawer.hrefs) === JSON.stringify(['/', '/gioi-thieu', ...aboutSubs, '/san-pham', '/thanh-vien', '/tin-tuc', '/lien-he']), drawer);
    }
    ok(`mobile ${path}: no console errors`, consoleErrors.length === 0, consoleErrors);
    await ctx.close();
  }

  /* ---------- Navigation between standalone pages via header/footer ---------- */
  {
    const { ctx, page } = await open(browser, '/san-pham');
    await page.locator('.nav-link[data-nav="tin-tuc"]').click();
    await page.waitForURL('**/tin-tuc', { timeout: 10000 });
    await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true', null, { timeout: 20000 });
    const r = await page.evaluate(() => ({ path: location.pathname, title: document.title, ids: [...document.querySelectorAll('main section[id]')].map((s) => s.id) }));
    ok('header nav /san-pham -> /tin-tuc', r.path === '/tin-tuc' && r.title.includes('Tin tức') && JSON.stringify(r.ids) === '["tin-tuc"]', r);
    await page.locator('.footer__col a[href="/lien-he"]').click();
    await page.waitForURL('**/lien-he', { timeout: 10000 });
    await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true', null, { timeout: 20000 });
    const r2 = await page.evaluate(() => ({ path: location.pathname, ids: [...document.querySelectorAll('main section[id]')].map((s) => s.id) }));
    ok('footer /tin-tuc -> /lien-he', r2.path === '/lien-he' && JSON.stringify(r2.ids) === '["lien-he"]', r2);
    await ctx.close();
  }

  /* ---------- Back to top on standalone ---------- */
  {
    const { ctx, page } = await open(browser, '/san-pham');
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(400);
    const vis = await page.evaluate(() => document.querySelector('#backToTop').classList.contains('is-visible'));
    await page.locator('#backToTop').click();
    await page.waitForTimeout(1700);
    const y = await page.evaluate(() => Math.round(window.scrollY));
    ok('/san-pham: back-to-top visible and returns to top', vis && y <= 2, { vis, y });
    // Footer "Về đầu trang" on standalone scrolls this page to top without leaving it.
    const before = await page.evaluate(() => ({ href: document.querySelector('.footer__bottom a').getAttribute('href'), scrollTop: document.querySelector('.footer__bottom a').hasAttribute('data-scroll-top') }));
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(500);
    await page.locator('.footer__bottom a[data-scroll-top]').click();
    await page.waitForTimeout(1700);
    const foot = await page.evaluate(() => ({ path: location.pathname, hash: location.hash, y: Math.round(window.scrollY) }));
    ok('/san-pham: footer "Về đầu trang" scrolls current page to top (stays on /san-pham)', before.href === '#' && before.scrollTop && foot.path === '/san-pham' && foot.hash === '' && foot.y <= 2, { before, foot });
    await ctx.close();
  }
  /* ---------- Footer back-to-top on home ---------- */
  {
    const { ctx, page } = await open(browser, '/');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(500);
    await page.locator('.footer__bottom a[href="#trang-chu"]').click();
    await page.waitForTimeout(1800);
    const foot = await page.evaluate(() => ({ path: location.pathname, hash: location.hash, y: Math.round(window.scrollY) }));
    ok('home: footer "Về đầu trang" returns to hero', foot.path === '/' && foot.hash === '#trang-chu' && foot.y <= 4, foot);
    await ctx.close();
  }
  /* ---------- Header "Trang chủ" returns from standalone to home ---------- */
  {
    const { ctx, page } = await open(browser, '/san-pham');
    await page.locator('.nav-link[data-nav="trang-chu"]').click();
    await page.waitForURL((u) => u.pathname === '/', { timeout: 10000 }).catch(() => {});
    await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true', null, { timeout: 20000 });
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({ path: location.pathname, hash: location.hash, ids: [...document.querySelectorAll('main section[id]')].map((s) => s.id), active: [...document.querySelectorAll('.nav-link.is-active')].map((a) => a.getAttribute('data-nav')) }));
    ok('header Trang chủ: /san-pham -> / home with Trang chủ active', r.path === '/' && r.hash === '' && r.ids[0] === 'trang-chu' && r.active.join(',') === 'trang-chu', r);
    await ctx.close();
  }

  await browser.close();
  const failed = results.filter((r) => !r.pass);
  console.log(`\nTOTAL ${results.length} checks, ${results.length - failed.length} passed, ${failed.length} failed`);
  if (failed.length) console.log('FAILED:\n' + failed.map((f) => ' - ' + f.name + ' :: ' + JSON.stringify(f.detail)).join('\n'));
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
