import { reviewFlags, validReview } from './clash-review.mjs'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { chromium } from 'playwright'

const root = fileURLToPath(new URL('../', import.meta.url))
const outDir = await mkdtemp(path.join(tmpdir(), 'clash-lab-'))
const entry = 'ui-tests/fighting-physical-roster/index.html'
const output = process.env.CLASH_VISUAL ?? 'clash-visual.json'
const cases = [],
  errors = []
const views = [
  { width: 640, height: 360 },
  { width: 360, height: 640 },
]
const impactsOnly = process.argv.includes('--impacts-only')
const full = process.argv.includes('--full')
let browser
try {
  await build({
    configFile: false,
    root,
    publicDir: false,
    resolve: { alias: { $lib: path.join(root, 'src/lib') } },
    logLevel: 'error',
    build: { outDir, rollupOptions: { input: path.join(root, entry) } },
  })
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    args: ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage()
  page.on('pageerror', (err) => errors.push(err.message))
  await page.route('https://fixture.test/**', (route) =>
    route.fulfill({ path: path.join(outDir, new URL(route.request().url()).pathname) }),
  )
  await page.goto('https://fixture.test/' + entry)
  await page.waitForFunction(() => window.physicalRoster)
  const ids = full
    ? await page.evaluate(() => window.physicalRoster.ids)
    : ['hisoka', 'chrollo', 'kurapika']
  for (const viewport of views) {
    await page.setViewportSize(viewport)
    for (const [i, id] of ids.entries()) {
      const options = {
        id,
        viewport,
        impactsOnly,
        technique: i % 2 ? 'ryu' : 'ko',
        facing: i % 2 ? -1 : 1,
      }
      for (const fx of [false, true]) {
        const result = await page.evaluate((opts) => window.physicalRoster.review(opts), {
          ...options,
          fx,
        })
        const { times, hashes } = result.review
        const p95 = impactsOnly
          ? null
          : [...times].sort((a, b) => a - b)[Math.ceil(times.length * 0.95) - 1]
        const reference = cases.find((c) => c.id === id)
        const consistent =
          !reference || JSON.stringify(reference.review.hashes) === JSON.stringify(hashes)
        const pass =
          consistent && result.finite && result.unchanged && !result.glError && validReview(result)
        const flags = reviewFlags(result.review)
        cases.push({ ...result, viewport, fx, flags, p95, consistent, pass })
        if (!pass) console.error(id, viewport, fx, result.review.contacts)
      }
    }
  }
} finally {
  await browser?.close()
  await rm(outDir, { recursive: true, force: true })
}
const pass = cases.length === (full ? 160 : 12) && cases.every((c) => c.pass) && !errors.length
await writeFile(output, JSON.stringify({ pass, impactsOnly, errors, cases }))
console.log({
  output,
  pass,
  cases: cases.length,
  errors,
  flagged: cases.filter((c) => c.flags.length).length,
  failed: cases.filter((c) => !c.pass).map((c) => c.id),
})
if (!pass) process.exitCode = 1
