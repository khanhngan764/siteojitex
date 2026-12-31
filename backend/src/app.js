import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apiRouter } from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const defaultDistDir = path.resolve(__dirname, '../../frontend/dist');

/**
 * Builds the Express application.
 * - `/api/*` → JSON API (never cached)
 * - everything else → built Vite frontend from `frontend/dist` (production / tests)
 */
export function createApp({ distDir = defaultDistDir } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', apiRouter);

  const hasBuild = fs.existsSync(path.join(distDir, 'index.html'));
  if (hasBuild) {
    app.use(
      express.static(distDir, {
        index: 'index.html',
        setHeaders(res, filePath) {
          // Hashed Vite bundles are immutable; the HTML shell must stay fresh.
          if (filePath.includes(`${path.sep}assets${path.sep}`) && /-[A-Za-z0-9_-]{8,}\.(js|css)$/.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        }
      })
    );

    // Single-page app fallback for non-API GET requests.
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      if (req.path.startsWith('/api')) return next();
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res
        .status(503)
        .type('text/plain; charset=utf-8')
        .send('Frontend chưa được build. Chạy "npm run build" trước khi khởi động backend.');
    });
  }

  app.use((_req, res) => {
    res.status(404).json({ ok: false, error: 'not_found' });
  });

  // Central error handler (invalid JSON body, oversized payload, unexpected errors).
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ ok: false, error: 'invalid_json' });
    }
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ ok: false, error: 'payload_too_large' });
    }
    console.error('[api] unexpected error:', err);
    if (req.path.startsWith('/api')) {
      return res.status(500).json({ ok: false, error: 'internal_error' });
    }
    return res.status(500).type('text/plain').send('Internal Server Error');
  });

  return app;
}

export { apiRouter };
