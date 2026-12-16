import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { mkdtemp, rm } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { build } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { chromium } from 'playwright'

const root = fileURLToPath(new URL('../', import.meta.url))
const outDir = await mkdtemp(path.join(tmpdir(), 'clash-director-'))
const entry = 'ui-tests/fighting-director/index.html'
async function checkTake(page, portrait) {
  if (portrait) await page.getByRole('combobox', { name: 'Cadre' }).selectOption({ index: 1 })
  await page.getByRole('button', { name: 'Enregistrer depuis ce point' }).click()
  await page.getByText('Pause', { exact: true }).waitFor()
  await page.waitForTimeout(portrait ? 2500 : 900)
  await page.getByText('Pause', { exact: true }).click()
  const link = page.getByRole('link', { name: /Télécharger/ })
  await link.waitFor()
  const result = await link.evaluate(async (anchor) => {
    const video = document.createElement('video')
    video.muted = true
    video.src = anchor.href
    await video.play()
    await new Promise((resolve) => video.requestVideoFrameCallback(resolve))
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, 1, 1)
    video.pause()
    return {
      width: video.videoWidth,
      height: video.videoHeight,
      red: ctx.getImageData(0, 0, 1, 1).data[0],
    }
  })
  assert.equal(result.width, portrait ? 720 : 1280)
  assert.equal(result.height, portrait ? 1280 : 720)
  console.log(result)
  assert.ok(result.red > 170)
  const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
  assert.match(download.suggestedFilename(), /^clash-replay\.(webm|mp4)$/)
  assert.equal(await download.failure(), null)
}
async function run() {
  await build({
    root,
    configFile: false,
    publicDir: false,
    plugins: [svelte({ configFile: false })],
    resolve: { alias: { $lib: path.join(root, 'src/lib') } },
    css: { postcss: { plugins: [] } },
    logLevel: 'error',
    build: { outDir, emptyOutDir: true, rollupOptions: { input: path.join(root, entry) } },
  })
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 900 } })
    page.setDefaultTimeout(12000)
    page.on('pageerror', (error) => console.error(error))
    await page.route('https://fixture.test/**', (route) =>
      route.fulfill({ path: path.join(outDir, new URL(route.request().url()).pathname) }),
    )
    await page.goto('https://fixture.test/' + entry)
    await checkTake(page, false)
    await checkTake(page, true)
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    )
    await page.addInitScript(() => {
      window.MediaRecorder = undefined
    })
    await page.reload()
    await page.getByText(/Ce navigateur/).waitFor()
  } finally {
    await browser.close()
  }
}
try {
  await run()
  console.log('Director video checks passed')
} finally {
  await rm(outDir, { recursive: true, force: true })
}
