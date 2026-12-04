import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const single = mode === 'single' // `npm run build:single` -> ONE html file that works by double-click
  return {
    base: './',
    plugins: [react(), ...(single ? [viteSingleFile()] : [])],
    build: { outDir: single ? 'dist-single' : 'dist' },
    server: {
      open: true, // opens the browser automatically
      // In dev, requests to /api are proxied to the backend, so there are no CORS problems.
      proxy: { '/api': { target: env.VITE_PROXY_TARGET || 'http://localhost:5000', changeOrigin: true } },
    },
  }
})
