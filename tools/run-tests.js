/**
 * One-command test runner.
 *
 *   npm test                     build frontend → start Express (API + dist) on
 *                                :4173 → run API + all browser suites
 *   npm run test:api             API contract tests only
 *   npm run test:counter         build + start + counter suite
 *   npm run test:motion          build + start + motion suite
 *   npm run test:carousel        build + start + carousel suite (tour "Khoảnh khắc")
 *   npm run test:about-carousel  build + start + about photo-deck suite
 *   npm run test:scroll-fx       build + start + on-scroll FX suite
 *   npm run test:pages           build + start + standalone pages suite
 *   npm run test:interaction     build + start + interaction suite
 *   npm run test:audit           build + start + a11y/SEO audit
 *
 * The server is always stopped afterwards, even when a suite fails.
 */
const { spawn, spawnSync } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');
const port = Number(process.env.OJITEX_TEST_PORT) || 4173;
const origin = `http://127.0.0.1:${port}`;

const SUITES = {
  api: { script: 'api-test.js', needsBrowser: false },
  audit: { script: 'audit.js', needsBrowser: true },
  counter: { script: 'counter-test.js', needsBrowser: true },
  motion: { script: 'motion-test.js', needsBrowser: true },
  carousel: { script: 'carousel-test.js', needsBrowser: true },
  aboutCarousel: { script: 'about-carousel-test.js', needsBrowser: true },
  scrollFx: { script: 'scroll-fx-test.js', needsBrowser: true },
  pages: { script: 'pages-test.js', needsBrowser: true },
  interaction: { script: 'interaction-test.js', needsBrowser: true }
};

const DEFAULT_ORDER = ['api', 'counter', 'motion', 'carousel', 'aboutCarousel', 'scrollFx', 'pages', 'interaction', 'audit'];
const args = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const selected = args.length ? args : DEFAULT_ORDER;

for (const name of selected) {
  if (!SUITES[name]) {
    console.error(`Unknown suite "${name}". Available: ${Object.keys(SUITES).join(', ')}`);
    process.exit(2);
  }
}

const skipBuild = process.argv.includes('--no-build') || process.env.OJITEX_SKIP_BUILD === '1';
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, { stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  return result.status === null ? 1 : result.status;
}

function waitForServer(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const attempt = async () => {
      try {
        const res = await fetch(`${url}/api/health`);
        if (res.ok) return resolve();
      } catch {
        // server not up yet
      }
      if (Date.now() > deadline) return reject(new Error(`Server did not become ready at ${url}`));
      setTimeout(attempt, 200);
    };
    attempt();
  });
}

(async () => {
  if (!skipBuild) {
    console.log('\n[test] Building frontend (vite build)…');
    const buildCode = run(npmCmd, ['run', 'build'], { cwd: root, shell: process.platform === 'win32' });
    if (buildCode !== 0) {
      console.error('[test] Build failed — aborting.');
      process.exit(buildCode);
    }
  }

  const serverEntry = path.join(root, 'backend', 'src', 'server.js');
  console.log(`\n[test] Starting Express (API + frontend/dist) on ${origin}…`);
  const server = spawn(process.execPath, [serverEntry], {
    cwd: root,
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let serverLog = '';
  server.stdout.on('data', (chunk) => { serverLog += chunk; });
  server.stderr.on('data', (chunk) => { serverLog += chunk; process.stderr.write(chunk); });

  let serverExited = false;
  server.on('exit', () => { serverExited = true; });

  const stopServer = () => {
    if (serverExited) return;
    serverExited = true;
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  };
  process.on('SIGINT', () => { stopServer(); process.exit(130); });
  process.on('SIGTERM', () => { stopServer(); process.exit(143); });

  const results = [];
  try {
    try {
      await waitForServer(origin);
    } catch (err) {
      console.error(String(err));
      console.error(serverLog);
      throw err;
    }

    for (const name of selected) {
      const suite = SUITES[name];
      console.log(`\n[test] ── ${name} ── (${suite.script})`);
      const started = Date.now();
      const code = run(process.execPath, [path.join(__dirname, suite.script)], {
        cwd: root,
        env: { ...process.env, OJITEX_TEST_URL: `${origin}/`, OJITEX_TEST_PORT: String(port) }
      });
      results.push({ name, code, ms: Date.now() - started });
    }
  } finally {
    stopServer();
  }

  console.log('\n[test] Summary');
  for (const result of results) {
    console.log(`  ${result.code === 0 ? 'PASS' : 'FAIL'}  ${result.name.padEnd(12)} ${(result.ms / 1000).toFixed(1)}s`);
  }
  const failed = results.filter((result) => result.code !== 0);
  console.log(failed.length ? `\n[test] ${failed.length} suite(s) failed: ${failed.map((r) => r.name).join(', ')}` : '\n[test] All suites passed.');
  process.exit(failed.length ? 1 : 0);
})().catch((err) => {
  console.error('[test] FATAL', err);
  process.exit(1);
});
