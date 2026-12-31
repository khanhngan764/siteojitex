/**
 * Base URL used by every end-to-end Playwright script.
 *
 * `npm test` builds the frontend and starts the Express server (serving both
 * the API and frontend/dist) on port 4173. Point OJITEX_TEST_URL at another
 * origin when testing a deployment or `npm run dev` (http://127.0.0.1:5173/).
 */
const port = Number(process.env.OJITEX_TEST_PORT) || 4173;

module.exports = process.env.OJITEX_TEST_URL || `http://127.0.0.1:${port}/`;
