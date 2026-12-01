import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET } = loadEnv(mode, process.cwd(), '');
  const target = API_PROXY_TARGET || 'http://127.0.0.1:5000';
  const proxy = { '/api': target, '/uploads': target };
  return {
    plugins: [react()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { host: true, port: 3000, proxy },
    preview: { host: true, port: 3000, proxy },
  };
});
