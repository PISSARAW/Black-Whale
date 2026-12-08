import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(web, '../../output/sarasa')
const music = path.join(output, 'music/Power Cleaners.wav')
const entry = 'demos/sarasa/power-cleaners/index.html'
const discovery = process.argv.includes('--discovery')
const stem = discovery ? 'Power-Cleaners-Kuroro-et-Paku' : 'Power-Cleaners-Le-Tram-Suspendu'
const stills = process.argv.includes('--stills')
const width = stills ? 960 : 1280
const fps = 24
const duration = discovery ? 9.5 : 52
const marks = [5.1, 10.6, 15, 18, 22.46, 24.42, 30, 40.5]
const scratch = await mkdtemp(path.join(os.tmpdir(), 'power-cleaners-'))

async function images(page, times) {
  const frames = await page.evaluate(
    (batch) => batch.map((time) => window.cleaners.jpeg(time)),
    times,
  )
  return frames.map((base64) => Buffer.from(base64, 'base64'))
}

async function makeStills(page) {
  const times = discovery
    ? [0.2, 1.5, 2.4, 3.8, 4.65, 6.7, 8.15, 9.25]
    : [1.7, 7.6, 12, 17, 20.7, 22.48, 25.5, 30.45, 31.4, 37, 43.1, 50]
  const folder = path.join(output, `${stem}-reperage`)
  await mkdir(folder, { recursive: true })
  const frames = await images(page, times)
  await Promise.all(frames.map((frame, i) => writeFile(path.join(folder, `${i + 1}.jpg`), frame)))
}

async function encode(page) {
  let audio = music
  if (discovery) {
    audio = path.join(scratch, 'discovery.wav')
    const voice = process.env.KOKORO_PYTHON ?? '/tmp/black-whale-level-zero-tts/env/bin/python'
    const soundScript = path.join(web, 'demos/sarasa/power-cleaners/discovery_sound.py')
    const synth = spawn(voice, [soundScript, music, audio], { stdio: 'inherit' })
    assert.equal((await once(synth, 'close'))[0], 0, 'Échec du doublage témoin')
  }
  const tempFile = path.join(output, `.${stem}-${process.pid}.mp4`)
  const proc = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-nostdin',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-i',
      audio,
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
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-movflags',
      '+faststart',
      tempFile,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const closed = once(proc, 'close')
  try {
    for (let begin = 0; begin < fps * duration; begin += 12) {
      const length = Math.min(12, fps * duration - begin)
      const times = Array.from({ length }, (_, i) => (begin + i) / fps)
      const frames = await images(page, times)
      await new Promise((resolve, reject) => {
        proc.stdin.write(Buffer.concat(frames), (error) => (error ? reject(error) : resolve()))
      })
      if (begin % (10 * fps) === 0) process.stdout.write(`Rendu à ${begin / fps} s\n`)
    }
    proc.stdin.end()
    assert.equal((await closed)[0], 0, 'Échec de l’encodage vidéo')
    await rename(tempFile, path.join(output, `${stem}.mp4`))
  } catch (error) {
    proc.kill()
    await closed
    throw error
  } finally {
    await rm(tempFile, { force: true })
  }
}

const server = await createServer({
  root: web,
  configFile: false,
  publicDir: false,
  css: { postcss: { plugins: [] } },
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  cacheDir: path.join(scratch, 'vite'),
  optimizeDeps: { entries: [entry] },
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})

try {
  await mkdir(output, { recursive: true })
  await server.listen()
  const browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    const page = await browser.newPage({ viewport: { width, height: (width * 9) / 16 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    const port = server.httpServer.address().port
    const query = new URLSearchParams({
      capture: '1',
      width,
      marks: marks.join(','),
      duration: '52',
    })
    if (discovery) query.set('discovery', '1')
    await page.goto(`http://127.0.0.1:${port}/${entry}?${query}`)
    await page.waitForFunction(() => window.cleaners, undefined, { timeout: 15_000 })
    if (stills) await makeStills(page)
    else await encode(page)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
