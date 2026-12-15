import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const output = process.env.GREED_WALK_SCREENSHOTS
if (output) await mkdir(output, { recursive: true })
const server = await createServer({
  configFile: false,
  resolve: { alias: { $lib: fileURLToPath(new URL('../../web/src/lib', import.meta.url)) } },
  cacheDir: '.svelte-kit/walk-audit-cache',
  publicDir: 'static',
  server: { host: '127.0.0.1', port: 0, hmr: false, ws: false, watch: null },
  optimizeDeps: {
    include: [
      'three',
      'three/addons/loaders/GLTFLoader.js',
      'three/addons/utils/BufferGeometryUtils.js',
    ],
  },
  plugins: [
    {
      name: 'greed-terrain-check',
      configureServer({ middlewares }) {
        middlewares.use('/walk-check', (_, response) => {
          response.setHeader('content-type', 'text/html; charset=utf-8')
          response.end(
            '<!doctype html><canvas width="640" height="400" style="width:640px;height:400px"></canvas>',
          )
        })
      },
    },
  ],
})

await server.listen()
let browser
try {
  browser = await chromium.launch({
    ...(process.env.GREED_CHROME ? { executablePath: process.env.GREED_CHROME } : {}),
  })
  const page = await browser.newPage({ viewport: { width: 660, height: 420 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(new URL('/walk-check', server.resolvedUrls.local[0]).href)
  const entries = await page.evaluate(async () => {
    const { playTerrainAudit } = await import('/scripts/play-terrain-audit.mjs')
    return playTerrainAudit()
  })

  const failures = []
  await page.evaluate(() => window.walkFromTrainingWallToGalleries())
  console.log('Trajet de la paroi d’exercice aux galeries franchi à pied.')
  for (const id of entries) {
    try {
      const result = await page.evaluate((id) => window.visitAtlasSite(id), id)
      assert(result.steps > 0)
      console.log(JSON.stringify(result))
      if (output) await page.locator('canvas').screenshot({ path: path.join(output, id + '.png') })
    } catch (error) {
      failures.push(`${id} ${error.message}`)
    }
  }
  const interiors = await page.evaluate(async () => {
    const { checkCityInteriors } = await import('/scripts/check-city-interiors.mjs')
    return checkCityInteriors()
  })
  assert(interiors.buildings >= 100 && interiors.floors >= 100)
  assert.equal(Object.keys(interiors.byTown).length, 9)
  for (const [town, totals] of Object.entries(interiors.byTown))
    console.log(JSON.stringify({ town, ...totals }))
  console.log(
    `${interiors.buildings} portes et ${interiors.floors} étages atteints à pied, sauvegarde et retour compris`,
  )
  assert.deepEqual(errors, [])
  assert.deepEqual(failures, [])
  console.log(`${entries.length} destinations atteintes et rendues dans la scène 3D`)
} finally {
  await browser?.close()
  await server.close()
}
