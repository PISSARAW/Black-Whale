import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(web, '../../output/sarasa/Power-Cleaners-Modeles')
const previewDir = path.join(output, 'vues')
const entry = 'demos/sarasa/power-cleaners/models/index.html'
const only = process.argv.slice(2)
const scratch = await mkdtemp(path.join(os.tmpdir(), 'cleaners-models-'))
await mkdir(previewDir, { recursive: true })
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

try {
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
    const errors = []
    page.on('pageerror', (error) => {
      errors.push(error.message)
      process.stderr.write(error.stack + '\n')
    })
    page.on('console', (message) => {
      if (message.type() === 'warning' && /No target|GLTFExporter/.test(message.text()))
        process.stderr.write(message.text() + '\n')
    })
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/${entry}`)
    await page.waitForFunction(() => window.cleanerModels, undefined, { timeout: 20000 })
    const list = await page.evaluate(() => window.cleanerModels.list)
    const details = []
    for (const { id, category } of list) {
      if (only.length && !only.includes(id)) continue
      const result = await page.evaluate((name) => window.cleanerModels.exportOne(name, true), id)
      const dir = path.join(output, category)
      await mkdir(dir, { recursive: true })
      const name = `${id}.glb`
      const data = Buffer.from(result.data, 'base64')
      if (data.toString('ascii', 0, 4) !== 'glTF' || data.readUInt32LE(8) !== data.length)
        throw new Error(`Export invalide : ${id}`)
      await writeFile(path.join(dir, name), data)
      const previews = []
      for (const [index, url] of result.images.entries()) {
        const file = `${id}-${['face', 'dos', 'portrait', 'portrait-trois-quarts'][index]}.jpg`
        await writeFile(path.join(previewDir, file), Buffer.from(url, 'base64'))
        previews.push(`vues/${file}`)
      }
      details.push({ ...result.details, file: `${category}/${name}`, previews })
      process.stdout.write(`${id} · ${result.details.triangles.toLocaleString('fr')} triangles\n`)
    }
    if (errors.length) throw new Error(errors.join('\n'))
    const indexPath = path.join(output, 'inventaire.json')
    let previous = []
    if (only.length) {
      try {
        previous = JSON.parse(await readFile(indexPath, 'utf8')).models
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }
    const models = new Map([...previous, ...details].map((model) => [model.id, model]))
    await writeFile(
      indexPath,
      JSON.stringify(
        {
          format: 'GLB 2.0',
          up: 'Y',
          front: '+Z',
          units: 'm',
          models: list.map(({ id }) => models.get(id)).filter(Boolean),
        },
        null,
        2,
      ) + '\n',
    )
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
