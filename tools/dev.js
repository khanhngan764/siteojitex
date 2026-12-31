/**
 * Shared development launcher: Express API (node --watch) + Vite dev server
 * (proxying /api to the backend). Ctrl+C stops both.
 */
const { spawn } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');
const children = [];
let shuttingDown = false;

function run(label, args, extraEnv = {}) {
  const child = spawn(process.execPath, args, {
    cwd: root,
    env: { ...process.env, ...extraEnv },
    stdio: 'inherit'
  });
  children.push(child);
  child.on('exit', (code) => {
    if (shuttingDown) return;
    console.log(`[dev] ${label} exited (code ${code}); stopping the other process.`);
    shutdown(code || 0);
  });
  return child;
}

function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exitCode = code;
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

/* Backend API on :4000, Vite on :5173 with /api proxied to :4000. */
run('backend', [path.join(root, 'backend', 'src', 'server.js')]);
run('frontend', [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), '--config', path.join(root, 'frontend', 'vite.config.js')]);
