import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (err, req) => {
            if (req.url === '/api/health') return;
            console.warn(`[Vite Proxy] ${req.method} ${req.url} error: ${err.message}`);
          });
        }
      }
    }
  }
})
