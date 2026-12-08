import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('..', import.meta.url))
const work = process.argv[2] && path.resolve(process.argv[2])
if (!work) throw Error('Pass an output directory.')
const options = new Set(process.argv.slice(3))
const pilot = options.delete('--pilot')
const target = '/demos/without-you-opening/escapeCoverage.html'
const { fps, cuts } = JSON.parse(
  await readFile(new URL('../demos/without-you-opening/escapeEdit.json', import.meta.url), 'utf8'),
)
await mkdir(work, { recursive: true })

const jobs = new Map()
for (const [from, to, panels] of cuts) {
  for (const angle of panels) {
    if (angle === 'main' || (options.size && !options.has(angle))) continue
    const start = Math.round(from * fps)
    const end = Math.round(to * fps)
    if (!jobs.has(angle)) jobs.set(angle, [])
    jobs.get(angle).push({ start, end, name: `${angle}-${start}-${end}` })
  }
}

const server = await createServer({
  configFile: false,
  root: web,
  cacheDir: path.join(work, 'vite-' + process.pid),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  optimizeDeps: { entries: [target.slice(1)], holdUntilCrawlEnd: false },
  server: {
    fs: { allow: [path.resolve(web, '../..')] },
    host: '127.0.0.1',
    port: 0,
    hmr: false,
    watch: null,
  },
  logLevel: 'error',
})

async function picture(page, { name, start, end }) {
  const part = path.join(work, name + '.part.mp4')
  const encoder = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '15',
      '-threads',
      '3',
      '-pix_fmt',
      'yuv420p',
      '-video_track_timescale',
      '12288',
      part,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(encoder, 'close')
  encoder.stdin.on('error', () => {})
  try {
    for (let frame = start; frame < end; frame += 8) {
      const images = await page.evaluate(
        ([from, count]) => Array.from({ length: count }, (_, i) => window.coverage.jpeg(from + i)),
        [frame, Math.min(8, end - frame)],
      )
      for (const image of images) {
        if (encoder.exitCode !== null) throw Error('Frame encoder exited.')
        if (!encoder.stdin.write(Buffer.from(image, 'base64'))) await once(encoder.stdin, 'drain')
      }
    }
    encoder.stdin.end()
    const [code] = await done
    if (code !== 0) throw Error('Frame encoder exited with status ' + code)
    await rename(part, path.join(work, name + '.mp4'))
    console.log(name)
  } finally {
    if (encoder.exitCode === null) encoder.kill()
  }
}

async function shoot(browser, angle, takes) {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error))
  try {
    const port = server.httpServer.address().port
    await page.goto(`http://127.0.0.1:${port}${target}?angle=${angle}&width=${pilot ? 960 : 1920}`)
    await page
      .waitForFunction(() => window.coverage, null, { timeout: 18000 })
      .catch((error) => {
        throw errors[0] ?? error
      })
    for (const take of takes) {
      if (pilot) {
        const jpg = await page.evaluate(
          (frame) => window.coverage.jpeg(frame),
          (take.start + take.end) >> 1,
        )
        await writeFile(path.join(work, take.name + '.jpg'), Buffer.from(jpg, 'base64'))
      } else await picture(page, take)
      if (errors.length) throw errors[0]
    }
  } finally {
    await page.close()
  }
}

let browser
const queue = [...jobs]
const failures = []
try {
  await server.listen()
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
  })
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const [angle, takes] = queue.shift()
        try {
          await shoot(browser, angle, takes)
        } catch (error) {
          failures.push(angle)
          console.error(angle, error)
        }
      }
    }),
  )
} finally {
  await browser?.close()
  await server.close()
}
if (failures.length) process.exitCode = 1
