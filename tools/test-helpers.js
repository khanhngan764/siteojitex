/**
 * Shared helpers for the Playwright end-to-end scripts.
 */
const fs = require('fs');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
].filter(Boolean);

/** Path to a locally installed Chromium-based browser (playwright-core has no bundled one). */
function chromePath() {
  const found = CHROME_CANDIDATES.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error('No Chromium-based browser found. Set CHROME_PATH to chrome.exe/msedge.exe.');
  }
  return found;
}

/**
 * The React app boots asynchronously (GET /api/bootstrap → first render →
 * behaviour modules → document.fonts.ready). Every navigation target waits for
 * the html[data-app-ready="true"] flag before a script starts sampling.
 */
async function waitReady(page, timeout = 20000) {
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === 'true',
    null,
    { timeout }
  );
}

module.exports = { chromePath, waitReady };
