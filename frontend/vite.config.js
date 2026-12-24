import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_');

  // Stop early with a clear message instead of failing later in the browser.
  if (!env.VITE_API_BASE_URL) {
    throw new Error(
      'VITE_API_BASE_URL is missing. Copy frontend/.env.example to frontend/.env and set it.'
    );
  }

  return {
    plugins: [react(), tailwindcss()],
    // The backend only accepts requests from CLIENT_URL (port 5173 by default),
    // so fail if the port is taken rather than silently moving to another one.
    server: { port: 5173, strictPort: true },
    preview: { port: 5173, strictPort: true },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './tests/setup.js',
      // Tests replace the API, so they never send a request to a real one.
      env: { VITE_API_BASE_URL: 'http://api.test/api' },
    },
  };
});
