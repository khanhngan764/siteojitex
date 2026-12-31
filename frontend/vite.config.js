import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

/**
 * Vite configuration.
 * - root is always `frontend/` (even when Vite is launched from the repo root)
 * - production build goes to `frontend/dist` and is served by the Express API
 * - `/api` is proxied to the backend during `npm run dev`
 * - `public/` files are served from the site root, so `assets/images/*` keeps working
 */
const root = fileURLToPath(new URL('.', import.meta.url));
const API_TARGET = process.env.OJITEX_API_URL || 'http://127.0.0.1:4000';

export default defineConfig({
  root,
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020'
  }
});
