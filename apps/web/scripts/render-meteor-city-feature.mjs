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

const web = fileURLToPath(new URL('../', import.meta.url))
const media = path.resolve(web, '../../output/sarasa')
const demo = 'demos/sarasa/meteor-city/feature.html'
const cutFile = path.join(web, 'demos/sarasa/version-longue/plans-25.json')
const plans = JSON.parse(await readFile(cutFile, 'utf8'))
const args = process.argv.slice(2)
const preview = args.includes('--stills')
const names = args.filter((arg) => !arg.startsWith('--'))
const keys = names.length ? names : Object.keys(plans)
for (const key of keys) assert.ok(Object.hasOwn(plans, key), 'Unknown cut ' + key)
const output = process.env.METEOR_FEATURE_OUTPUT ?? path.join(media, 'version-25')
const width = preview ? 960 : 1280
const scratch = await mkdtemp(path.join(os.tmpdir(), 'meteor-feature-'))

function run(program, argv, stdin = 'ignore') {
  return spawn(program, argv, { stdio: [stdin, 'inherit', 'inherit'] })
}

async function mixAudio(key) {
  const cached =
    process.env.METEOR_FEATURE_AUDIO && path.join(process.env.METEOR_FEATURE_AUDIO, key)
  if (cached && existsSync(path.join(cached, 'feature.wav'))) return cached
  const destination = path.join(scratch, key)
  await mkdir(destination, { recursive: true })
  const shared = '/tmp/black-whale-level-zero-tts/env/bin/python'
  const python = process.env.KOKORO_PYTHON ?? (existsSync(shared) ? shared : 'python3')
  const synthesis = run(python, [
    path.join(web, 'demos/sarasa/formation_395_feature_sound.py'),
    key,
    destination,
  ])
  assert.equal((await once(synthesis, 'close'))[0], 0, 'Unable to synthesize ' + key)
  return destination
}

function renderFrames(page, indices) {
  return page.evaluate((batch) => batch.map((index) => window.tour395.jpeg(index)), indices)
}

async function capture(page, { process, count, key }) {
  for (let first = 0; first < count; first += 12) {
    const indices = Array.from({ length: Math.min(12, count - first) }, (_, index) => first + index)
    for (const image of await renderFrames(page, indices)) {
      assert.equal(process.exitCode, null, 'Encoder stopped')
      if (!process.stdin.write(Buffer.from(image, 'base64'))) await once(process.stdin, 'drain')
    }
    if (first % 240 === 0) console.log(key, first + '/' + count)
  }
}

async function encode(page, { key, source }) {
  const count = plans[key].duration * 24
  const pending = path.join(output, '.' + key + '-' + process.pid + '.mp4')
  const captions = plans[key].lines.length > 0
  const codec =
    process.platform === 'darwin'
      ? ['-c:v', 'h264_videotoolbox', '-b:v', '3900k', '-allow_sw', '0']
      : ['-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-threads:v', '4']
  const ffmpeg = run(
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
      '24',
      '-i',
      'pipe:0',
      '-i',
      path.join(source, 'feature.wav'),
      ...(captions ? ['-i', path.join(source, 'feature.srt')] : []),
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      ...(captions ? ['-map', '2:s:0', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng'] : []),
      ...codec,
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-metadata:s:a:0',
      'language=eng',
      '-movflags',
      '+faststart',
      '-t',
      String(plans[key].duration),
      pending,
    ],
    'pipe',
  )
  const done = once(ffmpeg, 'close')
  ffmpeg.stdin.on('error', () => {})
  try {
    await capture(page, { process: ffmpeg, count, key })
    ffmpeg.stdin.end()
    assert.equal((await done)[0], 0)
    await rename(pending, path.join(output, key + '.mp4'))
    console.log(key + '.mp4')
  } finally {
    ffmpeg.stdin.end()
    await done
    await rm(pending, { force: true })
  }
}

const server = await createServer({
  root: web,
  configFile: false,
  publicDir: false,
  cacheDir: path.join(scratch, 'vite'),
  css: { postcss: { plugins: [] } },
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  optimizeDeps: { entries: [demo] },
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})
let browser
try {
  await mkdir(output, { recursive: true })
  await server.listen()
  browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ??
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  const page = await browser.newPage({ viewport: { width, height: (width * 9) / 16 } })
  let pageError
  page.on('pageerror', (error) => {
    pageError = error
    console.error(error)
  })
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  for (const key of keys) {
    if (
      process.env.METEOR_FEATURE_RESUME &&
      !preview &&
      existsSync(path.join(output, key + '.mp4'))
    )
      continue
    pageError = undefined
    const source = preview ? null : await mixAudio(key)
    await page.goto(origin + '/' + demo + '?scene=' + key + '&width=' + width)
    await page.waitForFunction(() => window.tour395, undefined, { timeout: 35000 })
    if (key === 'gradins') {
      const atlas = await prepareCleanersReel({ sources: media, scratch, breakdown: true })
      await page.evaluate((value) => window.tour395.cleanersAtlas(value), atlas)
    }
    if (source) {
      const mouth = JSON.parse(await readFile(path.join(source, 'mouth.json'), 'utf8'))
      assert.equal(mouth.length, plans[key].duration * 24)
      await page.evaluate((values) => window.tour395.mouth(values), mouth)
      await encode(page, { source, key })
    } else {
      const beats = [0.05, 0.24, 0.45, 0.68, 0.9].map((at) =>
        Math.round(at * plans[key].duration * 24),
      )
      const images = await renderFrames(page, beats)
      await Promise.all(
        images.map((image, i) =>
          writeFile(path.join(output, key + '-' + i + '.jpg'), Buffer.from(image, 'base64')),
        ),
      )
    }
    if (pageError) throw pageError
  }
} finally {
  await browser?.close()
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
