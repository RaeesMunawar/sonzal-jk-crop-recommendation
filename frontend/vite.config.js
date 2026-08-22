import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: '/',
  build: {
    outDir: 'dist',
  },
  server: {
    port: 3000,
    strictPort: false,
    open: false,
    // DEV only proxy — points to local backend
    // In production Railway serves everything from one domain (no proxy needed)
    proxy: {
      '/api': {
        target: 'http://localhost:4500',
        changeOrigin: true
      }
    }
  }
});