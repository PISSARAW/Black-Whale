import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { prepareCleanersReel } from './formation-395-cleaners-reel.mjs'
import { stillPlan } from './formation-395-still-plan.mjs'
import {
  beginnings,
  breakdown,
  demo,
  finale,
  flashback,
  invitation,
  projection,
  rangers,
  recording,
  reprise,
  screening,
  segment,
  stem,
} from './formation-395-render-config.mjs'

const web = fileURLToPath(new URL('../', import.meta.url))

const output = process.env.METEOR_395_OUTPUT ?? path.join(web, '../../output/sarasa')

const locale = { suffix: 'en', track: 'eng' }

const preview = process.argv.includes('--stills')

const width = preview ? 960 : 1280

const scratch = await mkdtemp(path.join(os.tmpdir(), 'formation-395-tour-'))

function run(program, args) {
  return spawn(program, args, { stdio: ['pipe', 'inherit', 'inherit'] })
}

async function mix() {
  const source = flashback ? 'formation_395_flashback_sound.py' : 'formation_395_tour_sound.py'
  const sharedPython = '/tmp/black-whale-level-zero-tts/env/bin/python'
  const voicePython =
    process.env.KOKORO_PYTHON ?? (existsSync(sharedPython) ? sharedPython : 'python3')
  const proc = run(flashback ? voicePython : 'python3', [
    path.join(web, 'demos/sarasa', source),
    scratch,
    ...(segment ? [segment[2]] : []),
  ])
  assert.equal((await once(proc, 'close'))[0], 0, 'Guide track synthesis failed')
  return JSON.parse(await readFile(path.join(scratch, 'mouth.json'), 'utf8'))
}

async function frames(page, indices) {
  const data = await page.evaluate(
    (batch) => batch.map((index) => window.tour395.jpeg(index)),
    indices,
  )
  return data.map((image) => Buffer.from(image, 'base64'))
}

async function renderStills(page) {
  const { marks, folder } = stillPlan(segment, flashback)
  const images = await frames(
    page,
    marks.map((mark) => Math.round(mark * 24)),
  )
  const directory = path.join(output, folder)
  await mkdir(directory, { recursive: true })
  await Promise.all(
    images.map((image, index) =>
      writeFile(path.join(directory, `plan-${marks[index].toFixed(2)}.jpg`), image),
    ),
  )
}

async function encode(page, { fps, duration }) {
  const video = path.join(output, stem + '.mp4')
  const srt = path.join(scratch, `${stem}.${locale.suffix}.srt`)
  const pending = path.join(output, '.' + stem + '.' + process.pid + '.mp4')
  const proc = run('ffmpeg', [
    '-v',
    'error',
    '-f',
    'image2pipe',
    '-c:v',
    'mjpeg',
    '-framerate',
    String(fps),
    '-i',
    'pipe:0',
    '-i',
    path.join(scratch, 'sound.wav'),
    '-i',
    srt,
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-map',
    '2:s:0',
    '-t',
    String(duration),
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
    '-af',
    'loudnorm=I=-18:TP=-2:LRA=7',
    '-ar',
    '48000',
    '-c:a',
    'aac',
    '-b:a',
    '160k',
    '-c:s',
    'mov_text',
    '-metadata:s:a:0',
    `language=${locale.track}`,
    '-metadata:s:s:0',
    `language=${locale.track}`,
    '-movflags',
    '+faststart',
    pending,
  ])
  const done = once(proc, 'close')
  proc.stdin.on('error', () => {})
  try {
    await capture(page, { proc, count: fps * duration })
    proc.stdin.end()
    assert.equal((await done)[0], 0, 'MP4 encode failed')
    await rename(pending, video)
    await rename(srt, path.join(output, `${stem}.${locale.suffix}.srt`))
    process.stdout.write(video + '\n')
  } finally {
    proc.stdin.end()
    await done
    await rm(pending, { force: true })
  }
}

async function capture(page, { proc, count }) {
  for (let first = 0; first < count; first += 12) {
    const indices = Array.from({ length: Math.min(12, count - first) }, (_, index) => first + index)
    for (const image of await frames(page, indices)) {
      assert.equal(proc.exitCode, null, 'MP4 encode stopped')
      if (!proc.stdin.write(image)) await once(proc.stdin, 'drain')
    }
    if (first % 96 === 0) process.stdout.write(`Image ${first}/${count}\n`)
  }
}

async function startServer() {
  const server = await createServer({
    root: web,
    configFile: false,
    publicDir: false,
    css: { postcss: { plugins: [] } },
    cacheDir: path.join(scratch, 'vite'),
    resolve: { alias: { $lib: path.join(web, 'src/lib') } },
    optimizeDeps: { entries: [demo] },
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    logLevel: 'error',
  })
  return server.listen()
}

async function captureFilm(server, mouth, cleanersAtlas) {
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
    page.on('pageerror', (error) => {
      errors.push(error.message)
      process.stderr.write(error.stack + '\n')
    })
    const origin = `http://127.0.0.1:${server.httpServer.address().port}`
    const start = segment ? `&start=${segment[1]}` : ''
    await page.goto(`${origin}/${demo}?capture&width=${width}${start}`)
    await page.waitForFunction(() => window.tour395, undefined, { timeout: 15_000 })
    if (cleanersAtlas)
      await page.evaluate((atlas) => window.tour395.cleanersAtlas(atlas), cleanersAtlas)
    await page.evaluate((values) => window.tour395.mouth(values), mouth)
    const timing = await page.evaluate(() => ({
      fps: window.tour395.fps,
      duration: window.tour395.duration,
    }))
    assert.equal(timing.fps * timing.duration, mouth.length)
    if (preview) await renderStills(page)
    else await encode(page, timing)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

let server

try {
  await mkdir(output, { recursive: true })
  const cleanersAtlas =
    rangers ||
    invitation ||
    recording ||
    screening ||
    projection ||
    breakdown ||
    reprise ||
    finale ||
    beginnings
      ? await prepareCleanersReel({
          sources: path.join(web, '../../output/sarasa'),
          scratch,
          projection,
          breakdown,
          reprise,
          finale,
          beginnings,
          useOrangeTake: recording || screening,
        })
      : null
  const mouth = await mix()
  server = await startServer()
  await captureFilm(server, mouth, cleanersAtlas)
} finally {
  await server?.close()
  await rm(scratch, { recursive: true, force: true })
}
