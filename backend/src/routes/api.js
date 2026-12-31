import { Router } from 'express';
import { products, productFilters, productCategories } from '../data/products.js';
import { news } from '../data/news.js';
import { members, mapDots, mapClusters, mapLegend } from '../data/members.js';
import { stats } from '../data/stats.js';
import { validateContact } from '../validators/contact.js';
import { createContactStore } from '../services/contactStore.js';

const contactStore = createContactStore();

const findOr404 = (items, key, res) => {
  const item = items.find((entry) => entry.key === key);
  if (!item) {
    res.status(404).json({ ok: false, error: 'not_found' });
    return null;
  }
  return item;
};

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'ojitex-api', time: new Date().toISOString() });
});

/** Everything the page needs for a first render, in one round-trip. */
apiRouter.get('/bootstrap', (_req, res) => {
  res.json({
    products,
    productFilters,
    productCategories,
    news,
    members: { items: members, mapDots, mapClusters, mapLegend },
    stats
  });
});

apiRouter.get('/products', (_req, res) => {
  res.json({ items: products, filters: productFilters, categories: productCategories });
});

apiRouter.get('/products/:key', (req, res) => {
  const product = findOr404(products, req.params.key, res);
  if (product) res.json(product);
});

apiRouter.get('/news', (_req, res) => {
  res.json({ items: news });
});

apiRouter.get('/news/:key', (req, res) => {
  const article = findOr404(news, req.params.key, res);
  if (article) res.json(article);
});

apiRouter.get('/members', (_req, res) => {
  res.json({ items: members, mapDots, mapClusters, mapLegend });
});

apiRouter.get('/stats', (_req, res) => {
  res.json({ items: stats });
});

/**
 * Contact form — simulated delivery.
 * Validates the payload, stores it in memory and returns a receipt; no real
 * email/CRM is contacted.
 */
apiRouter.post('/contact', (req, res) => {
  const { data, errors, valid } = validateContact(req.body);
  if (!valid) {
    return res.status(422).json({
      ok: false,
      error: 'validation_failed',
      errors
    });
  }
  const entry = contactStore.add(data);
  return res.status(201).json({
    ok: true,
    simulated: true,
    id: entry.id,
    receivedAt: entry.receivedAt
  });
});

apiRouter.use((_req, res) => {
  res.status(404).json({ ok: false, error: 'not_found' });
});
