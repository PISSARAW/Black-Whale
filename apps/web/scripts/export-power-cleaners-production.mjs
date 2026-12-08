import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(web, '../../output/sarasa/Power-Cleaners-Production')
const scratch = await mkdtemp(path.join(os.tmpdir(), 'power-cleaners-production-'))
const entry = 'demos/sarasa/power-cleaners/production/index.html'
const only = new Set(process.argv.slice(2))
const categories = ['Kit', 'Cases']

const server = await createServer({
  root: web,
  configFile: false,
  publicDir: false,
  cacheDir: path.join(scratch, 'vite'),
  css: { postcss: { plugins: [] } },
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  optimizeDeps: { entries: [entry] },
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})

async function save(result, category) {
  const { id } = result.manifest
  const data = Buffer.from(result.binary, 'base64')
  if (data.toString('ascii', 0, 4) !== 'glTF' || data.readUInt32LE(8) !== data.length)
    throw new Error(`GLB invalide ${id}`)
  const file = `${category}/${id}.glb`
  const view = `${category}/${id}.jpg`
  await Promise.all([
    writeFile(path.join(output, file), data),
    writeFile(path.join(output, view), Buffer.from(result.jpg, 'base64')),
  ])
  process.stdout.write(
    `${id} · ${result.manifest.meshes} maillages · ${(data.length / 1e6).toFixed(2)} Mo\n`,
  )
  return { ...result.manifest, file, view }
}

try {
  await Promise.all(categories.map((name) => mkdir(path.join(output, name), { recursive: true })))
  await server.listen()
  const browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    const page = await browser.newPage()
    page.on('pageerror', (error) => process.stderr.write(error.stack + '\n'))
    const port = server.httpServer.address().port
    await page.goto(`http://127.0.0.1:${port}/${entry}`)
    await page.waitForFunction(() => window.powerCleanersProduction, undefined, { timeout: 25000 })
    const listing = await page.evaluate(() => ({
      cases: window.powerCleanersProduction.cases.map(({ id }) => id),
      models: window.powerCleanersProduction.models,
    }))
    const cases = [],
      models = []
    for (const id of listing.cases) {
      if (only.size && !only.has(id)) continue
      const result = await page.evaluate(
        (value) => window.powerCleanersProduction.exportFrame(value),
        id,
      )
      cases.push(await save(result, 'Cases'))
    }
    for (const id of listing.models) {
      if (only.size && !only.has(id)) continue
      const result = await page.evaluate(
        (value) => window.powerCleanersProduction.exportModel(value),
        id,
      )
      models.push(await save(result, 'Kit'))
    }
    const indexPath = path.join(output, 'inventaire.json')
    let previous
    try {
      previous = JSON.parse(await readFile(indexPath, 'utf8'))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    const combine = (old, fresh, order) => {
      const map = new Map([...old, ...fresh].map((row) => [row.id, row]))
      return order.map((id) => map.get(id)).filter(Boolean)
    }
    if (!only.size || previous) {
      await writeFile(
        indexPath,
        JSON.stringify(
          {
            format: 'GLB 2.0',
            stageAxis: 'Y',
            scenes: combine(only.size ? previous.scenes : [], cases, listing.cases),
            assets: combine(only.size ? previous.assets : [], models, listing.models),
          },
          null,
          2,
        ) + '\n',
      )
    }
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
