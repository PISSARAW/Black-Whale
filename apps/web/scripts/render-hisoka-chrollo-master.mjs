import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const root = path.resolve(web, '../..')
const output = path.join(root, 'output/hisoka-chrollo-master-120')
const args = process.argv.slice(2)
const stills = args.includes('--stills')
const replace = args.includes('--replace')
const fighters = args.includes('--fighters')
const arena = args.includes('--arena')
const width = Number(process.env.HISOKA_MASTER_WIDTH ?? (stills ? 960 : 1920))
const previewAt = Number(process.env.HISOKA_MASTER_PREVIEW_AT ?? 0.44)
const alternateTimeline = process.env.HISOKA_MASTER_TIMELINE
const alternateOutput = process.env.HISOKA_MASTER_OUTPUT
const source = path.join(output, '.film-source/apps/web/src/lib')
const tourSource = path.join(output, '.film-tour/apps/web/src/lib')
const ids = args.filter((arg) => /^35[1-6][.-]/.test(arg))
const chapters = args.filter((arg) => /^35[1-6]$/.test(arg)).map(Number)
const selection = chapters.length ? chapters : [...new Set(ids.map((id) => Number(id.slice(0, 3))))]

function cmd(program, params) {
  return spawn(program, params, { stdio: ['pipe', 'inherit', 'inherit'] })
}

async function jpegVideo(page, shot, file) {
  const video = cmd('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-f',
    'image2pipe',
    '-c:v',
    'mjpeg',
    '-framerate',
    '24',
    '-i',
    'pipe:0',
    '-an',
    '-vf',
    'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '18',
    '-bf',
    '0',
    '-f',
    'h264',
    file,
  ])
  const done = once(video, 'exit')
  for (let offset = 0; offset < shot.frames; offset += 12) {
    const images = await page.evaluate(
      ({ offset, count }) =>
        Array.from({ length: count }, (_, i) => window.master.jpeg(offset + i)),
      { offset, count: Math.min(12, shot.frames - offset) },
    )
    for (const image of images) {
      if (!video.stdin.write(Buffer.from(image, 'base64'))) await once(video.stdin, 'drain')
    }
  }
  video.stdin.end()
  const [code] = await done
  if (code) throw new Error(`JPEG encoder exited ${code}`)
}

async function exists(file) {
  return Boolean(
    await stat(file).then(
      (item) => item.size > 0,
      () => false,
    ),
  )
}

async function preparePage(server) {
  const browser = await chromium.launch({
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
    `http://127.0.0.1:${server.httpServer.address().port}/demos/hisoka-chrollo-master/?w=${width}`,
  )
  await page.waitForFunction(() => !!window.master, null, { timeout: 60_000 })
  return { browser, page }
}

function planDirectory() {
  return (
    alternateOutput ||
    path.join(
      output,
      arena
        ? stills
          ? '.audit-decor'
          : 'prises-decor'
        : stills
          ? 'comparaison-film'
          : 'prises-film',
    )
  )
}

async function renderPlan(page, shot, canEncode) {
  const dir = planDirectory()
  const extension = stills ? 'jpg' : 'h264'
  const file = path.join(dir, `${shot.id}.${extension}`)
  await mkdir(dir, { recursive: true })
  if (!stills && !replace && (await exists(file))) return
  await page.evaluate((shot) => window.master.load(shot), shot)
  if (stills) {
    const mark = Math.min(shot.frames - 1, Math.max(0, Math.round(shot.frames * previewAt)))
    const jpeg = await page.evaluate((frame) => window.master.jpeg(frame), mark)
    await writeFile(file, Buffer.from(jpeg, 'base64'))
  } else if (canEncode) {
    try {
      const encoded = await page.evaluate(() => window.master.clip())
      await writeFile(file, Buffer.from(encoded, 'base64'))
    } catch (error) {
      process.stderr.write(`${shot.id}: ${error.message}. Réessai via JPEG.\n`)
      await jpegVideo(page, shot, file)
    }
  } else {
    await jpegVideo(page, shot, file)
  }
  process.stdout.write(`${shot.id} ${shot.frames} images\n`)
}

function hasFighter(shot) {
  return shot.actors.some(({ role, endRole }) =>
    [role, endRole].some((name) => ['hisoka', 'chrollo', 'decoy'].includes(name)),
  )
}

const server = await createServer({
  root: web,
  configFile: false,
  publicDir: false,
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: { $film: source, $filmTour: tourSource, $lib: path.join(web, 'src/lib') },
    dedupe: ['three'],
  },
  cacheDir: path.join(output, '.vite'),
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null, fs: { allow: [root] } },
  logLevel: 'error',
})
let browser
try {
  await server.listen()
  const prepared = await preparePage(server)
  browser = prepared.browser
  const { page } = prepared
  const canEncode = await page.evaluate(() => window.master.supported())
  process.stdout.write(`Encodeur AVC navigateur ${canEncode ? 'disponible' : 'indisponible'}\n`)
  for (const chapter of selection.length ? selection : [351, 352, 353, 354, 355, 356]) {
    const timeline = JSON.parse(
      await readFile(alternateTimeline || path.join(output, `timeline-${chapter}.json`), 'utf8'),
    )
    const shots = timeline.shots
      .filter((item) => !ids.length || ids.includes(item.id))
      .filter((item) => !fighters || hasFighter(item))
    for (const shot of shots) {
      await renderPlan(page, shot, canEncode)
    }
  }
} finally {
  await browser?.close()
  await server.close()
}
