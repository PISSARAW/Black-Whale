import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  publicDir: false,
  resolve: { alias: { $lib: fileURLToPath(new URL('../../src/lib', import.meta.url)) } },
  css: { postcss: { plugins: [] } },
  server: {
    fs: { allow: [fileURLToPath(new URL('../../../../', import.meta.url))] },
    host: '127.0.0.1',
    port: 3047,
    strictPort: true,
  },
})
