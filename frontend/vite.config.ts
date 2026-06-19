import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        ws: true,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('[PROXY ERROR]', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('[PROXY]', req.method, req.url, '-> http://localhost:8000');
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('[PROXY]', req.method, req.url, '<-', proxyRes.statusCode);
          });
        },
      }
    }
  }
})
