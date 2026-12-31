import { createApp } from './app.js';

const port = Number(process.env.PORT) || 4000;
const host = process.env.HOST || '127.0.0.1';

const app = createApp();
const server = app.listen(port, host, () => {
  console.log(`[ojitex-api] http://${host}:${port}`);
  console.log(`[ojitex-api] API: http://${host}:${port}/api/health`);
});

const shutdown = (signal) => {
  console.log(`[ojitex-api] ${signal} received, shutting down…`);
  server.close(() => process.exit(0));
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
