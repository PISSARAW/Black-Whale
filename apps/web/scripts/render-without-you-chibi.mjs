import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('..', import.meta.url))
const work = process.argv[2] && path.resolve(process.argv[2])
if (!work) throw Error('Pass an output directory.')
const options = new Set(process.argv.slice(3))
const pilot = options.delete('--pilot')
const location = '/demos/without-you-opening/chibi/index.html'
const all = JSON.parse(
  await readFile(new URL('../demos/without-you-opening/chibi/cues.json', import.meta.url), 'utf8'),
)
const queue = all.filter(({ id }) => !options.size || options.has(id))
await mkdir(work, { recursive: true })

const server = await createServer({
  configFile: false,
  root: web,
  cacheDir: path.join(work, 'vite-' + process.pid),
  optimizeDeps: { entries: [location.slice(1)], holdUntilCrawlEnd: false },
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})

async function still(page, { id, start, end, changes = [] }) {
  const positions = [
    Math.min(24, end - start - 1),
    ...changes.map(({ at }) => Math.round(at * 24) + 26),
  ]
  for (const frame of positions) {
    const jpg = await page.evaluate(({ id, frame }) => window.chibi.jpeg(id, frame), { id, frame })
    await writeFile(path.join(work, `${id}-${frame}.jpg`), Buffer.from(jpg, 'base64'))
  }
}

async function render(page, { id, start, end }) {
  const destination = path.join(work, id + '.mp4')
  if (
    await access(destination).then(
      () => true,
      () => false,
    )
  )
    return
  const part = path.join(work, id + '.part.mp4')
  const frames = end - start
  const ffmpeg = spawn(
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
      '12',
      '-i',
      'pipe:0',
      '-vf',
      'fps=24',
      '-frames:v',
      String(frames),
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-threads:v',
      '2',
      '-crf',
      '15',
      '-pix_fmt',
      'yuv420p',
      '-color_range',
      'pc',
      '-video_track_timescale',
      '12288',
      part,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(ffmpeg, 'close')
  ffmpeg.stdin.on('error', () => {})
  try {
    for (let frame = 0; frame < frames; frame += 20) {
      const images = await page.evaluate(
        ({ id, frame, count }) =>
          Array.from({ length: count }, (_, index) => window.chibi.jpeg(id, frame + index * 2)),
        { id, frame, count: Math.ceil(Math.min(20, frames - frame) / 2) },
      )
      for (const shot of images) {
        if (ffmpeg.exitCode !== null) throw Error(`Encoder stopped during ${id}`)
        if (!ffmpeg.stdin.write(Buffer.from(shot, 'base64'))) await once(ffmpeg.stdin, 'drain')
      }
    }
    ffmpeg.stdin.end()
    const [code] = await done
    if (code !== 0) throw Error('Encoder exited with status ' + code)
    await rename(part, destination)
    console.log(id, frames)
  } finally {
    if (ffmpeg.exitCode === null) ffmpeg.kill()
  }
}

async function consume(browser) {
  const page = await browser.newPage()
  try {
    const port = server.httpServer.address().port
    await page.goto(`http://127.0.0.1:${port}${location}`)
    await page.waitForFunction(() => window.chibi)
    while (queue.length) {
      const cue = queue.shift()
      await (pilot ? still : render)(page, cue)
    }
  } finally {
    await page.close()
  }
}

let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const workers = Array.from({ length: Math.min(3, queue.length) }, () => consume(browser))
  const results = await Promise.allSettled(workers)
  const failed = results.find((result) => result.status === 'rejected')
  if (failed) throw failed.reason
} finally {
  await browser?.close()
  await server.close()
}
