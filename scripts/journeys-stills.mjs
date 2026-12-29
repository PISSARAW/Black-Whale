// With the web development server running, use
// node scripts/journeys-stills.mjs [journey-slug] to refresh the stills.
// Use the same static Tour models, chapter data and camera as the 3D tab.
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'

const site = new URL(process.env.JOURNEYS_URL ?? 'http://localhost:3000')
const web = new URL('../apps/web/', import.meta.url)
const resolve = createRequire(new URL('package.json', web)).resolve
const kit = createRequire(resolve('@sveltejs/kit/package.json'))
const { unflatten } = await import(kit.resolve('devalue'))

async function readStories() {
  const response = await fetch(new URL('/fr/journeys/__data.json', site))
  const result = (await response.json()).nodes.at(-1)
  if (!result?.data) throw Error('Start the web development server before rendering Journeys.')
  return unflatten(result.data).journeys
}

async function prepare(page) {
  await page.routeWebSocket(/^ws:/, () => {})
  await page.route('**/preview-journey', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<style>canvas{display:block;width:1280px;height:720px}</style><canvas></canvas>',
    }),
  )
  await page.goto(new URL('/preview-journey', site).href)
  await page.evaluate(async () => {
    const { preview } = await import('/src/routes/journeys/interior.ts')
    const canvas = document.querySelector('canvas')
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })
    if (!gl) throw Error('WebGL 2 is required')
    window.studio = preview(canvas, gl)
  })
}
async function photograph(page, stage, observer) {
  const uri = await page.evaluate(
    async ({ stage, observer }) => {
      window.studio.focus(stage, observer)
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      return document.querySelector('canvas').toDataURL('image/webp', 0.9)
    },
    { stage, observer },
  )
  if (!uri.startsWith('data:image/webp;base64,')) throw Error('Could not render ' + stage.title)
  const name = observer ? stage.photo.replace('.webp', '-class.webp') : stage.photo
  if (!/^\/photos\/journeys\/[a-z0-9-]+\.webp$/.test(name)) throw Error('Unexpected image name')
  await writeFile(new URL('static' + name, web), Buffer.from(uri.split(',')[1], 'base64'))
}
async function capture(page, journey) {
  for (const stage of journey.stages) {
    if (!stage.photo.startsWith('/photos/journeys/')) continue
    await photograph(page, stage)
    const restricted = stage.cast.people.find((actor) => actor.witness)
    if (restricted)
      await photograph(
        page,
        stage,
        stage.people.find((person) => person.id !== restricted.witness).id,
      )
  }
}
const stories = await readStories()
const slug = process.argv[2]
const selected = stories.filter((story) => !slug || story.slug === slug)
if (!selected.length) throw Error('Unknown journey ' + slug)
await mkdir(new URL('static/photos/journeys/', web), { recursive: true })
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL ?? 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1376, height: 840 },
    reducedMotion: 'reduce',
  })
  await prepare(page)
  for (const story of selected) await capture(page, story)
} finally {
  await browser.close()
}
