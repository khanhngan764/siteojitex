/**
 * Serves the production build (frontend/dist) through the Express backend.
 * Usage: npm run serve   (PORT=4000 by default)
 */
const path = require('path');
const { spawn } = require('child_process');

process.env.NODE_ENV = process.env.NODE_ENV || 'production';

const child = spawn(process.execPath, [path.resolve(__dirname, '..', 'backend', 'src', 'server.js')], {
  stdio: 'inherit',
  env: process.env
});

child.on('exit', (code) => process.exit(code || 0));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
