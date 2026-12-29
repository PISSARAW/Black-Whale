import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const root = fileURLToPath(new URL('../../', import.meta.url))
const output = root + 'static/nen-academy/clash/'
const local = createRequire(import.meta.url)
const { build } = createRequire(local.resolve('vite'))('esbuild')

// Bundle only for the offline browser. No renderer or fighting data goes into the lesson.
const bundle = await build({
  absWorkingDir: root,
  entryPoints: ['scripts/nen-academy/scene.js'],
  platform: 'browser',
  format: 'iife',
  bundle: true,
  write: false,
  alias: { $lib: root + 'src/lib' },
  define: {
    'import.meta.env.DEV': 'false',
    'import.meta.env.PROD': 'true',
    'import.meta.env.SSR': 'false',
  },
})

await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage()
  page.on('pageerror', (error) => console.error(error.message))
  await page.setContent('<!doctype html><meta charset="utf-8"><canvas></canvas>')
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const all = await page.evaluate(() => window.shots)
  const filter = process.argv.slice(2)
  for (const key of all) {
    if (filter.length && !filter.includes(key.split('-')[0])) continue
    const url = await page.evaluate((name) => window.capture(name), key)
    if (!url.startsWith('data:image/webp;base64,')) throw new Error('WebP export failed for ' + key)
    await writeFile(output + key + '.webp', Buffer.from(url.split(',')[1], 'base64'))
    console.log(key)
  }
} finally {
  await browser.close()
}
