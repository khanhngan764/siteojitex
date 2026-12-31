/**
 * API contract tests (Node fetch, no browser).
 * Runs against the Express server started by tools/run-tests.js (or any
 * deployment via OJITEX_TEST_URL).
 */
const BASE_URL = require('./test-url.js');

let pass = 0;
let fail = 0;

function ok(name, cond, extra) {
  if (cond) {
    pass++;
    console.log('PASS', name);
  } else {
    fail++;
    console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra));
    process.exitCode = 1;
  }
}

async function request(path, options = {}) {
  const res = await fetch(new URL(path, BASE_URL), options);
  const text = await res.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, headers: res.headers, body };
}

const postJson = (path, payload) =>
  request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof payload === 'string' ? payload : JSON.stringify(payload)
  });

const validContact = {
  name: 'Nguyễn Văn An',
  company: 'Công ty ABC',
  email: 'an@congty.vn',
  phone: '0912 345 678',
  need: 'Báo giá sản phẩm',
  message: 'Cần báo giá 5.000 thùng carton RSC in 2 màu, giao tại Đồng Nai.',
  consent: true
};

(async () => {
  /* Health + cache headers */
  {
    const r = await request('api/health');
    ok('GET /api/health → 200 ok', r.status === 200 && r.body.ok === true && r.body.service === 'ojitex-api', r.body);
    ok('API responses are not cached', /no-store/.test(r.headers.get('cache-control') || ''), r.headers.get('cache-control'));
  }

  /* Bootstrap payload */
  {
    const r = await request('api/bootstrap');
    const b = r.body || {};
    ok('GET /api/bootstrap → 200', r.status === 200 && b.ok !== false, r.status);
    ok('bootstrap: 44 products + 5 filters', Array.isArray(b.products) && b.products.length === 44 && b.productFilters.length === 5, {
      products: b.products && b.products.length,
      filters: b.productFilters && b.productFilters.length
    });
    const cats = b.productCategories || [];
    ok('bootstrap: 4 categories match ojitex.com.vn', cats.length === 4 && cats.map((c) => c.key + ':' + c.count).join(',') === 'rsc:12,wrap:8,special:16,flute:8' && cats[0].label === 'Sản phẩm in Công nghệ cao RSC' && cats[1].label === 'Wrap around carton' && cats[2].label === 'Các sản phẩm Chuyên dụng khác' && cats[3].label === 'Các loại tấm sóng', cats.map((c) => ({ key: c.key, label: c.label, count: c.count })));
    ok('bootstrap: filter chips mirror the 4 categories', b.productFilters.map((f) => f.key + ':' + f.count).join(',') === 'all:44,rsc:12,wrap:8,special:16,flute:8', b.productFilters.map((f) => f.key + ':' + f.count));
    ok('bootstrap: 3 news articles', Array.isArray(b.news) && b.news.length === 3 && b.news[0].key === 'anniversary', b.news && b.news.map((n) => n.key));
    ok('bootstrap: members + map', b.members && b.members.items.length === 8 && b.members.mapDots.length === 8 && b.members.mapClusters.length === 2 && b.members.mapLegend.length === 3);
    ok('bootstrap: 4 stats', Array.isArray(b.stats) && b.stats.map((s) => s.value).join(',') === '25,7,270,150', b.stats && b.stats.map((s) => s.value));
    const product = b.products.find((p) => p.key === 'heavy');
    ok('bootstrap: product fields for modal + card', product && product.title === 'Pallet carton chịu lực' && product.category === 'special' && product.points.length >= 3 && product.apps.length >= 2 && product.img.startsWith('/assets/images/') && product.en && product.en.title === 'Heavy-duty corrugated pallet', product && product.title);
    const display = b.products.find((p) => p.key === 'display');
    ok('bootstrap: Easy Display keeps its quote key + category', display && display.title === 'Easy Display' && display.category === 'special' && display.catLabel === 'Các sản phẩm Chuyên dụng khác', display && display.title);
    ok('bootstrap: every product has card + modal copy in VI/EN', new Set(b.products.map((p) => p.key)).size === 44 && b.products.every((p) => p.img.startsWith('/assets/images/products/') && p.points.length === 3 && p.apps.length === 4 && p.en && p.en.title && p.en.cardDesc && p.en.desc && p.en.points.length === 3), b.products.filter((p) => !p.en).map((p) => p.key));
    const article = b.news[0];
    ok('bootstrap: news fields for modal', article.modalTitle.includes('Lễ kỷ niệm 25 năm') && article.body.join('').includes('<blockquote>') && article.link.startsWith('https://ojitex.com.vn/'), article.modalTitle);
  }

  /* Individual resources + 404s */
  {
    const list = await request('api/products');
    ok('GET /api/products → 44 items + 5 filters + 4 categories', list.status === 200 && list.body.items.length === 44 && list.body.filters.length === 5 && list.body.categories.length === 4);

    const one = await request('api/products/heavy');
    ok('GET /api/products/heavy → product', one.status === 200 && one.body.key === 'heavy' && one.body.category === 'special', one.body && one.body.key);

    const missing = await request('api/products/does-not-exist');
    ok('GET /api/products/:unknown → 404 not_found', missing.status === 404 && missing.body.ok === false && missing.body.error === 'not_found', missing.body);

    const news = await request('api/news');
    ok('GET /api/news → 3 items', news.status === 200 && news.body.items.length === 3);

    const article = await request('api/news/trip');
    ok('GET /api/news/trip → article', article.status === 200 && article.body.key === 'trip' && article.body.body.length >= 3);

    const newsMissing = await request('api/news/nope');
    ok('GET /api/news/:unknown → 404 not_found', newsMissing.status === 404 && newsMissing.body.error === 'not_found', newsMissing.body);

    const members = await request('api/members');
    ok('GET /api/members → items + map', members.status === 200 && members.body.items.length === 8 && members.body.mapDots.length === 8);

    const stats = await request('api/stats');
    ok('GET /api/stats → 4 items', stats.status === 200 && stats.body.items.length === 4 && stats.body.items[0].suffix === '+');

    const unknown = await request('api/unknown');
    ok('GET /api/unknown → 404 JSON', unknown.status === 404 && unknown.body.error === 'not_found', unknown.body);
  }

  /* Contact validation + simulated delivery */
  {
    const blank = await postJson('api/contact', {});
    ok('POST /api/contact blank → 422 validation_failed', blank.status === 422 && blank.body.ok === false && blank.body.error === 'validation_failed', blank.body);
    const errors = blank.body.errors || {};
    ok('blank contact: errors for name, email, need, message, consent only', Boolean(errors.name && errors.email && errors.need && errors.message && errors.consent) && !errors.phone, errors);

    const badEmail = await postJson('api/contact', { ...validContact, email: 'an@bad', phone: '123', message: 'Ngắn' });
    const be = badEmail.body.errors || {};
    ok('contact rejects malformed email/phone/short message', badEmail.status === 422 && Boolean(be.email && be.phone && be.message) && !be.name, be);

    const noConsent = await postJson('api/contact', { ...validContact, consent: 'yes' });
    ok('consent must be boolean true', noConsent.status === 422 && Boolean(noConsent.body.errors && noConsent.body.errors.consent), noConsent.body);

    const created = await postJson('api/contact', validContact);
    ok('valid contact → 201 ok, simulated: true, id + receivedAt', created.status === 201 && created.body.ok === true && created.body.simulated === true && /^OJ-/.test(created.body.id) && !Number.isNaN(Date.parse(created.body.receivedAt)), created.body);

    const second = await postJson('api/contact', validContact);
    ok('simulated contact receipts have unique ids', second.status === 201 && second.body.id !== created.body.id, second.body.id);
  }

  /* Body parser errors */
  {
    const badJson = await postJson('api/contact', '{"name": ');
    ok('malformed JSON → 400 invalid_json', badJson.status === 400 && badJson.body.error === 'invalid_json', badJson.body);

    const huge = await postJson('api/contact', { ...validContact, message: 'x'.repeat(40 * 1024) });
    ok('oversized JSON → 413 payload_too_large', huge.status === 413 && huge.body.error === 'payload_too_large', huge.body);
  }

  console.log(`API_DONE pass=${pass} fail=${fail}`);
  process.exit(fail ? 1 : 0);
})().catch((err) => {
  console.error('FATAL', err);
  process.exit(1);
});
