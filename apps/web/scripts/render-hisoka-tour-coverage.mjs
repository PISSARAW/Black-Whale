import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const root = path.resolve(web, '../..')
const master = path.join(root, 'output/hisoka-chrollo-master-120')
const output = process.env.HISOKA_TOUR_OUTPUT || path.join(root, 'output/hisoka-chrollo-120-plans')
const clips = path.join(output, '.prises-tour')
const width = Number(process.env.HISOKA_TOUR_WIDTH ?? 1280)
const selection = process.argv.slice(2).map(Number)
const special = process.env.HISOKA_TOUR_PLAN
const plan = JSON.parse(await readFile(special || path.join(output, 'calage.json'), 'utf8'))
const source = process.env.HISOKA_TOUR_SOURCE
const run = promisify(execFile)
await mkdir(clips, { recursive: true })
const server = await createServer({
  root: web,
  configFile: false,
  publicDir: false,
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: {
      $film: path.join(master, '.film-source/apps/web/src/lib'),
      $filmTour: path.join(master, '.film-tour/apps/web/src/lib'),
      $lib: path.join(web, 'src/lib'),
    },
    dedupe: ['three'],
  },
  cacheDir: path.join(master, '.vite-tour'),
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null, fs: { allow: [root] } },
  logLevel: 'error',
})

async function broadcastFrames(row, { pictureWidth = 640, count = row.frames } = {}) {
  if (!source) throw new Error('Set HISOKA_TOUR_SOURCE for a matched broadcast')
  const scratch = await mkdtemp(path.join(os.tmpdir(), 'tour-screen-'))
  try {
    await run('ffmpeg', [
      '-nostdin',
      '-v',
      'error',
      '-threads',
      '2',
      '-ss',
      ((row.sourcePoint ?? row.point) / 24).toFixed(9),
      '-i',
      source,
      '-map',
      '0:v:0',
      '-an',
      '-frames:v',
      String(count),
      '-vf',
      `scale=${pictureWidth}:${Math.round((pictureWidth * 9) / 16)}:flags=lanczos`,
      '-threads',
      '1',
      '-q:v',
      '2',
      path.join(scratch, '%03d.jpg'),
    ])
    return await Promise.all(
      Array.from({ length: count }, async (_, i) => {
        const file = path.join(scratch, String(i + 1).padStart(3, '0') + '.jpg')
        const picture = 'data:image/jpeg;base64,' + (await readFile(file)).toString('base64')
        const caption = row.captions?.find(([start, end]) => i >= start && i < end)?.[2] ?? ''
        return { picture, caption }
      }),
    )
  } finally {
    await rm(scratch, { recursive: true, force: true })
  }
}

async function cityBackdrop() {
  if (!source) throw new Error('Set HISOKA_TOUR_SOURCE for the Chapter 351 street')
  const { stdout } = await run(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-ss',
      '1.29',
      '-i',
      source,
      '-map',
      '0:v:0',
      '-frames:v',
      '1',
      '-vf',
      'crop=1920:960:0:48',
      '-q:v',
      '3',
      '-f',
      'mjpeg',
      '-',
    ],
    { encoding: 'buffer' },
  )
  return 'data:image/jpeg;base64,' + stdout.toString('base64')
}

async function renderCity(row, file, preview) {
  if (!source) throw new Error('Set HISOKA_TOUR_SOURCE for the Chapter 351 exterior')
  const height = Math.round((width * 9) / 16)
  const bars = Math.round(height * 0.0444)
  const filters = `crop=${row.city.crop},scale=${width}:${height - 2 * bars}:flags=lanczos,pad=${width}:${height}:0:${bars}:0x050506`
  await run('ffmpeg', [
    '-nostdin',
    '-v',
    'error',
    '-y',
    '-ss',
    (row.city.start / 24).toFixed(9),
    '-i',
    source,
    '-map',
    '0:v:0',
    '-an',
    '-sn',
    '-vf',
    filters,
    '-frames:v',
    String(row.frames),
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '17',
    '-threads',
    '4',
    '-bf',
    '0',
    '-f',
    'h264',
    file,
  ])
  await run('ffmpeg', [
    '-nostdin',
    '-v',
    'error',
    '-y',
    '-i',
    file,
    '-ss',
    (row.frames / 48).toFixed(6),
    '-frames:v',
    '1',
    '-q:v',
    '2',
    preview,
  ])
}

async function render(page, row) {
  const name = String(row.number).padStart(3, '0')
  const file = path.join(clips, name + '.h264')
  const preview = path.join(clips, name + '.jpg')
  if (
    !selection.length &&
    (await stat(file).then(
      (item) => item.size > 0,
      () => false,
    ))
  )
    return
  if (row.city) await renderCity(row, file, preview)
  else {
    await page.evaluate(({ id, ambience }) => window.tour.load(id, ambience), {
      id: row.number,
      ambience: Boolean(special),
    })
    if (row.voiceMotion)
      await page.evaluate((value) => window.tour.setPerformance(value), {
        frames: row.frames,
        captions: row.captions,
        voiceMotion: row.voiceMotion,
      })
    if (row.street)
      await page.evaluate((picture) => window.tour.setCity(picture), await cityBackdrop())
    if (row.broadcast)
      await page.evaluate((frames) => window.tour.setBroadcast(frames), await broadcastFrames(row))
    if (row.gyoPlate)
      await page.evaluate((plate) => window.tour.setGyoPlate(plate), {
        introFrames: row.introFrames,
        frames: row.frames,
        pictures: await broadcastFrames(row, { pictureWidth: 1440, count: row.sourceFrames }),
      })
    const jpg = await page.evaluate(() => window.tour.preview())
    await writeFile(preview, Buffer.from(jpg, 'base64'))
    const video = await page.evaluate((frames) => window.tour.clip(frames), row.frames)
    await writeFile(file, Buffer.from(video, 'base64'))
  }
  process.stdout.write(`${name} ${row.frames} images · ${row.titre}\n`)
}

let browser
try {
  await server.listen()
  browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: [
      '--use-angle=metal',
      '--enable-unsafe-swiftshader',
      '--disable-background-timer-throttling',
    ],
  })
  const page = await browser.newPage({ viewport: { width, height: Math.round((width * 9) / 16) } })
  page.on('pageerror', (error) => process.stderr.write(`${error.stack}\n`))
  await page.goto(
    `http://127.0.0.1:${server.httpServer.address().port}/demos/hisoka-chrollo-master/tour-coverage.html?w=${width}`,
  )
  await page.waitForFunction(() => Boolean(window.tour), null, { timeout: 40_000 })
  const ids = await page.evaluate(() => window.tour.ids)
  const shots = plan.filter(
    (row) =>
      (special || row.number !== 98) &&
      ids.includes(row.number) &&
      (!selection.length || selection.includes(row.number)),
  )
  for (const row of shots) await render(page, row)
  process.stdout.write(`${shots.length} plans 3D disponibles.\n`)
} finally {
  await browser?.close()
  await server.close()
}
