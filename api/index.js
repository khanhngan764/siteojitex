/**
 * Vercel Serverless Function entry for the Express API.
 *
 * `vercel.json` rewrites `/api/*` to this function; Express still sees the
 * original path (`/api/health`, `/api/bootstrap`, …). The static frontend is
 * built to `frontend/dist` and served by Vercel's CDN, so `createApp()` runs
 * without a local `frontend/dist` inside the function bundle: every `/api/*`
 * route is mounted before the static/SPA handlers.
 *
 * The app is created once per warm function instance (module-level promise).
 * Root `package.json` is CommonJS, hence the dynamic import of the ESM backend.
 */
let appPromise;

module.exports = async function handler(req, res) {
  if (!appPromise) {
    appPromise = import('../backend/src/app.js').then(({ createApp }) => createApp());
  }
  const app = await appPromise;
  return app(req, res);
};
