import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const web = fileURLToPath(new URL('../../../', import.meta.url))

export default defineConfig({
  root: web,
  publicDir: false,
  css: { postcss: { plugins: [] } },
  cacheDir: fileURLToPath(new URL('../../../node_modules/.vite/meteor-city', import.meta.url)),
  resolve: {
    alias: { $lib: fileURLToPath(new URL('../../../src/lib', import.meta.url)) },
  },
  optimizeDeps: {
    entries: ['demos/sarasa/meteor-city/index.html', 'demos/sarasa/meteor-city/cast/index.html'],
  },
  server: { host: '127.0.0.1', port: 3039, strictPort: true },
})
