import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { soundtrackMotion } from './succession-music-motion.mjs'

const web = fileURLToPath(new URL('../', import.meta.url))
const scratch = await mkdtemp(path.join(os.tmpdir(), 'succession-opening-'))
const [destination, audio, mode, edition, range] = process.argv.slice(2)
const onirique = edition === '--onirique' || edition === '--onirique-berceau'
const laVeille = edition === '--la-veille'
const demo = laVeille
  ? 'la-veille'
  : onirique
    ? 'succession-opening/onirique'
    : 'succession-opening'
const query = edition === '--onirique-berceau' ? '?berceau' : edition === '--anime' ? '?anime' : ''
if (!destination) throw new Error('Provide an output directory.')
await mkdir(destination, { recursive: true })
const server = await createServer({
  configFile: false,
  root: web,
  publicDir: path.join(web, 'static'),
  cacheDir: path.join(scratch, 'vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  server: {
    watch: null,
    host: '127.0.0.1',
    port: 0,
    fs: { allow: [path.resolve(web, '../..')] },
    hmr: false,
  },
  logLevel: 'error',
})

function frameEncoder(target, lossless) {
  const soundtrack = audio ? ['-i', audio, '-map', '0:v:0', '-map', '1:a:0', '-c:a', 'copy'] : []
  return spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '24',
      '-vcodec',
      lossless ? 'png' : 'mjpeg',
      '-i',
      'pipe:0',
      ...soundtrack,
      '-vf',
      laVeille
        ? 'scale=1920:1080:flags=lanczos,setsar=1'
        : lossless
          ? 'pad=1920:1080:0:180:color=black,setsar=1'
          : 'scale=1920:720:flags=lanczos,pad=1920:1080:0:180:color=black,setsar=1',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      lossless ? '16' : '18',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      target,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
}
async function processFrames(page, cuts, { lossless, from, until }) {
  const target = path.join(destination, 'black-whale-opening-tour.mp4')
  const ffmpeg = frameEncoder(target, lossless)
  const finished = once(ffmpeg, 'close')
  const errors = []
  ffmpeg.stdin.on('error', (error) => errors.push(error))
  try {
    for (let shot = 0; shot < cuts.length - 1; shot++) {
      const length = cuts[shot + 1] - cuts[shot]
      const first = Math.max(0, from - cuts[shot])
      const end = Math.min(length, until - cuts[shot])
      if (first >= end) continue
      for (let frame = first; frame < end; frame++) {
        const image = await grab(page, { shot, frame, length, lossless })
        await new Promise((resolve, reject) => {
          ffmpeg.stdin.write(image, (error) => (error ? reject(error) : resolve()))
        })
      }
      console.log(`Rendered ${shot + 1}/${cuts.length - 1}`)
    }
    ffmpeg.stdin.end()
    const [exit] = await finished
    if (exit !== 0 || errors.length) throw new Error(`FFmpeg failed with status ${exit}`)
  } finally {
    if (ffmpeg.exitCode === null) ffmpeg.kill()
  }
}

async function grab(page, { shot, frame, length, lossless = false }) {
  const image = await page.evaluate(
    ({ shot, frame, length, lossless }) =>
      window.successionOpening[lossless ? 'png' : 'jpeg'](
        shot,
        frame / 24,
        frame / Math.max(1, length - 1),
      ),
    { shot, frame, length, lossless },
  )
  return Buffer.from(image, 'base64')
}

let browser
try {
  await server.listen()
  browser = await chromium.launch({
    channel: 'chrome',
    args:
      process.platform === 'darwin'
        ? ['--use-angle=metal', '--disable-background-timer-throttling']
        : ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => {
    errors.push(error.message)
    console.error(error)
  })
  page.on('console', (message) => {
    if (message.type() !== 'error' || !message.text().includes('Shader Error')) return
    errors.push(message.text())
    console.error(message.text())
  })
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/demos/${demo}/${query}`, {
    waitUntil: 'domcontentloaded',
    timeout: 90_000,
  })
  await page.waitForFunction(
    () => window.successionOpening || document.querySelector('vite-error-overlay'),
    undefined,
    { timeout: 90_000 },
  )
  if (errors.length) throw new Error(errors.join('\n'))
  const cuts = await page.evaluate(() => window.successionOpening.frames)
  if (edition === '--intro') cuts.splice(4)
  if (audio && (await page.evaluate(() => Boolean(window.successionOpening.setMusicMotion)))) {
    const start = await page.evaluate(() => window.successionOpening.musicStartFrame ?? 0)
    const motion = await soundtrackMotion(audio, start + cuts.at(-1))
    await page.evaluate((samples) => window.successionOpening.setMusicMotion(samples), motion)
  }
  if (mode === '--review') {
    for (let shot = 0; shot < cuts.length - 1; shot++) {
      const length = cuts[shot + 1] - cuts[shot]
      const jpeg = await grab(page, { shot, frame: Math.floor(length / 2), length })
      await writeFile(
        path.join(destination, `review-${String(shot + 1).padStart(2, '0')}.jpg`),
        jpeg,
      )
    }
  } else {
    const bounds = range?.match(/^f(\d+):(\d+)$/)
    const from = bounds ? Number(bounds[1]) : 0
    const until = bounds ? Number(bounds[2]) : cuts.at(-1)
    if ((range && !bounds) || from >= until || until > cuts.at(-1)) {
      throw new Error('Invalid frame range. Expected fFROM:UNTIL in the selected edition.')
    }
    const lossless = await page.evaluate(() => Boolean(window.successionOpening.png))
    await processFrames(page, cuts, { lossless, from, until })
  }
  if (errors.length) throw new Error(errors.join('\n'))
} finally {
  await browser?.close()
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
