import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { access, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { performance } from 'node:perf_hooks'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const workspace = path.resolve(web, '../..')
const {
  values,
  positionals: [chapter, directory],
} = parseArgs({
  allowPositionals: true,
  options: {
    stills: { type: 'boolean' },
    'headless-shell': { type: 'boolean' },
    limit: { type: 'string', default: '60' },
    fps: { type: 'string', default: '24' },
    height: { type: 'string', default: '720' },
    bitrate: { type: 'string', default: '900000' },
  },
})
if (!['depart', 'large', 'arrivee'].includes(chapter) || !directory) {
  throw new Error('Usage: node render-traversee-extended.mjs depart|large|arrivee DOSSIER')
}
const { stills } = values
const [fps, height, bitrate, limit] = ['fps', 'height', 'bitrate', 'limit'].map((key) =>
  Number(values[key]),
)
if (
  ![12, 24].includes(fps) ||
  ![540, 720].includes(height) ||
  !Number.isInteger(limit) ||
  limit < 1 ||
  limit > 60 ||
  !Number.isInteger(bitrate) ||
  bitrate < 100000
) {
  throw new RangeError('Fréquence, définition, débit ou nombre de plans invalide')
}
const width = (height * 16) / 9
const seconds = 6
const shots = JSON.parse(
  await readFile(path.join(web, 'demos/black-whale-voyage/extended', chapter + '.json')),
)
const bounds = { depart: [0, 41], large: [41, 82], arrivee: [82, 148] }[chapter]
if (
  shots.length !== 60 ||
  new Set(shots.map(({ id }) => id)).size !== 60 ||
  shots.some(
    (shot, i) =>
      !/^[a-z0-9-]+$/.test(shot.id) ||
      !shot.title ||
      shot.anchor < bounds[0] ||
      shot.anchor >= bounds[1] ||
      shot.anchor < (shots[i - 1]?.anchor ?? 0) ||
      ['anchor', 'azimuth', 'elevation', 'distance', 'pan', 'tilt', 'drift'].some(
        (key) => !Number.isFinite(shot[key]),
      ) ||
      shot.distance <= 0,
  )
)
  throw new Error('Plans invalides ou hors chronologie')

await mkdir(directory, { recursive: true })
const scratch = await mkdtemp(path.join(tmpdir(), 'traversee-'))
const server = await createServer({
  configFile: false,
  root: web,
  cacheDir: path.join(scratch, 'vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  server: { host: '127.0.0.1', port: 0, fs: { allow: [workspace] }, hmr: false, watch: null },
  logLevel: 'error',
})

async function captureStill(page, shot) {
  const jpeg = await page.evaluate((plan) => {
    const capture = window.mangaCapture
    capture.extendedFrame(plan, 3)
    return capture.extendedCanvas.toDataURL('image/jpeg', 0.87).split(',')[1]
  }, shot)
  return Buffer.from(jpeg, 'base64')
}

async function captureSequence(page, shot, settings) {
  return page.evaluate(
    async ({ shot, settings }) => {
      const capture = window.mangaCapture
      const chunks = []
      let failure
      const encoder = new VideoEncoder({
        output(chunk) {
          const bytes = new Uint8Array(chunk.byteLength)
          chunk.copyTo(bytes)
          chunks.push(bytes)
        },
        error(error) {
          failure = error
        },
      })
      encoder.configure(settings.config)
      try {
        for (let frame = 0; frame < settings.frames; frame++) {
          const timestamp = Math.round((frame * 1_000_000) / settings.fps)
          capture.extendedFrame(shot, frame / settings.fps)
          const picture = new VideoFrame(capture.extendedCanvas, { timestamp })
          encoder.encode(picture, { keyFrame: frame === 0 })
          picture.close()
          if (encoder.encodeQueueSize > 6) await encoder.flush()
        }
        await encoder.flush()
        if (failure) throw failure
        if (chunks.length !== settings.frames) throw new Error(`Images encodées : ${chunks.length}`)
        const blob = new Blob(chunks)
        return await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result.split(',')[1])
          reader.onerror = reject
          reader.readAsDataURL(blob)
        })
      } finally {
        if (encoder.state !== 'closed') encoder.close()
      }
    },
    { shot, settings },
  )
}

async function muxShot(encoded, dest) {
  const process = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-r',
      String(fps),
      '-f',
      'h264',
      '-i',
      'pipe:0',
      '-map',
      '0:v:0',
      '-c',
      'copy',
      '-movflags',
      '+faststart',
      dest,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const finished = once(process, 'close')
  process.stdin.on('error', () => process.kill())
  process.stdin.end(Buffer.from(encoded, 'base64'))
  const [code] = await finished
  if (code !== 0) throw new Error(`Impossible d’assembler ${dest} (FFmpeg ${code})`)
}

let browser
try {
  await server.listen()
  browser = await chromium.launch({
    channel: values['headless-shell'] ? undefined : 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width, height } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(
    `http://127.0.0.1:${server.httpServer.address().port}/demos/black-whale-voyage/manga.html?extended=${height}`,
  )
  await page.waitForFunction(() => window.mangaCapture, null, { timeout: 30000 })
  const config = {
    codec: 'avc1.42001f',
    width,
    height,
    bitrate,
    framerate: fps,
    hardwareAcceleration: 'prefer-hardware',
    latencyMode: 'realtime',
    avc: { format: 'annexb' },
  }
  if (
    !stills &&
    !(await page.evaluate(
      async (settings) => (await VideoEncoder.isConfigSupported(settings)).supported,
      config,
    ))
  ) {
    config.hardwareAcceleration = 'no-preference'
  }
  for (const [index, shot] of shots.slice(0, limit).entries()) {
    const dest = path.join(directory, shot.id + (stills ? '.jpg' : '.mp4'))
    if (
      await access(dest).then(
        () => true,
        () => false,
      )
    )
      continue
    const start = performance.now()
    const partial = dest + '.part.mp4'
    if (stills) await writeFile(partial, await captureStill(page, shot))
    else
      await muxShot(
        await captureSequence(page, shot, { config, fps, frames: fps * seconds }),
        partial,
      )
    if (errors.length) throw new Error(errors.join('\n'))
    await rename(partial, dest)
    console.log(
      `${chapter} · ${index + 1}/${limit} · ${shot.id} · ${((performance.now() - start) / 1000).toFixed(1)} s`,
    )
  }
} finally {
  await browser?.close()
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
