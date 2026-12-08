import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = process.env.METEOR_395_OUTPUT ?? path.join(web, '../../output/sarasa')
const demo = 'demos/sarasa/meteor-city/emptyAuditoriumCoda.html'
const stem = 'Meteor-City-Le-Spectacle-Qui-N-Aura-Jamais-Lieu'
const scratch = await mkdtemp(path.join(os.tmpdir(), 'empty-auditorium-'))
const sound = path.join(scratch, 'sound.wav')
const pending = path.join(output, '.' + stem + '.' + process.pid + '.mp4')
const sharedPython = '/tmp/black-whale-level-zero-tts/env/bin/python'
const width = 1280

async function musiclessMix() {
  const unattended =
    process.env.KOKORO_PYTHON ?? (existsSync(sharedPython) ? sharedPython : 'python3')
  const synthesis = spawn(
    unattended,
    [path.join(web, 'demos/sarasa/empty_auditorium_coda_sound.py'), sound],
    { stdio: 'inherit' },
  )
  assert.equal((await once(synthesis, 'close'))[0], 0, 'The remembered laughter mix failed')
}

async function capture(page) {
  const { fps, duration } = await page.evaluate(() => ({
    fps: window.emptyAuditoriumCoda.fps,
    duration: window.emptyAuditoriumCoda.duration,
  }))
  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-c:v',
      'mjpeg',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-i',
      sound,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '17',
      '-pix_fmt',
      'yuv420p',
      '-threads',
      '6',
      '-c:a',
      'aac',
      '-b:a',
      '160k',
      '-movflags',
      '+faststart',
      '-t',
      String(duration),
      pending,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(ffmpeg, 'close')
  ffmpeg.stdin.on('error', () => {})
  const frameCount = fps * duration
  try {
    for (let first = 0; first < frameCount; first += 12) {
      const images = await page.evaluate(
        ({ first, count }) =>
          Array.from({ length: count }, (_, index) =>
            window.emptyAuditoriumCoda.jpeg(first + index),
          ),
        { first, count: Math.min(12, frameCount - first) },
      )
      for (const image of images) {
        assert.equal(ffmpeg.exitCode, null, 'MP4 encode stopped')
        if (!ffmpeg.stdin.write(Buffer.from(image, 'base64'))) await once(ffmpeg.stdin, 'drain')
      }
    }
    ffmpeg.stdin.end()
    assert.equal((await done)[0], 0, 'MP4 encode failed')
  } finally {
    ffmpeg.stdin.end()
    await done
  }
}

let server
let browser
try {
  await mkdir(output, { recursive: true })
  if (!process.argv.includes('--stills')) await musiclessMix()
  server = await createServer({
    root: web,
    configFile: false,
    publicDir: false,
    cacheDir: path.join(scratch, 'vite'),
    css: { postcss: { plugins: [] } },
    resolve: { alias: { $lib: path.join(web, 'src/lib') } },
    optimizeDeps: { entries: [demo] },
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  })
  await server.listen()
  browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  const page = await browser.newPage({ viewport: { width, height: (width * 9) / 16 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(
    `http://127.0.0.1:${server.httpServer.address().port}/${demo}?capture&width=${width}`,
  )
  await page.waitForFunction(() => window.emptyAuditoriumCoda)
  if (process.argv.includes('--stills')) {
    for (const second of [0, 6, 12, 15, 18, 21, 22.5, 25]) {
      const frame = await page.evaluate(
        (time) => window.emptyAuditoriumCoda.jpeg(Math.round(time * 24)),
        second,
      )
      await writeFile(
        path.join(output, `empty-auditorium-${second}.jpg`),
        Buffer.from(frame, 'base64'),
      )
    }
  } else {
    await capture(page)
    await rename(pending, path.join(output, stem + '.mp4'))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server?.close()
  await rm(pending, { force: true })
  await rm(scratch, { recursive: true, force: true })
}
