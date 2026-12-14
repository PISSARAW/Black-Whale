import { writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'

// Use the same server modules and chapter catalogue as the web app.
const server = await createServer({
  configFile: false,
  css: { postcss: { plugins: [] } },
  resolve: { alias: { $lib: resolve('src/lib') } },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { buildHistory } = await server.ssrLoadModule('/src/lib/server/theories/history.ts')
  const history = await buildHistory()
  const out = process.env.BLACK_WHALE_WEB_OUTPUT ?? 'build'
  await mkdir(out, { recursive: true })
  await writeFile(resolve(out, 'theory-history.json'), JSON.stringify(history))
  console.log('Theory history through chapter', history.through)
} finally {
  await server.close()
}
