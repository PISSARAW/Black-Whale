import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, rename, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = process.env.METEOR_395_OUTPUT ?? path.join(root, '../../output/sarasa')
const demo = 'demos/sarasa/meteor-city/openingRooftop.html'
const scratch = await mkdtemp(path.join(os.tmpdir(), 'meteor-city-rooftop-'))
const width = 1280

async function renderClip(page, file) {
  const foley = path.join(scratch, 'wind.wav')
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-f',
    'lavfi',
    '-i',
    'anoisesrc=color=brown:amplitude=0.25:seed=39524:d=24:r=48000',
    '-af',
    'highpass=f=105,lowpass=f=850,volume=1.6,afade=t=in:d=0.4,afade=t=out:st=22.8:d=1.2',
    '-ac',
    '2',
    foley,
  ])
  const pending = path.join(output, '.rooftop-' + process.pid + '.mp4')
  const proc = spawn(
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
      foley,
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
      pending,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(proc, 'close')
  proc.stdin.on('error', () => {})
  try {
    for (let frame = 0; frame < 576; frame += 12) {
      const keys = Array.from({ length: 12 }, (_, index) => frame + index)
      const images = await page.evaluate(
        (indices) => indices.map((index) => window.rooftop.jpeg(index)),
        keys,
      )
      for (const jpeg of images) {
        if (proc.exitCode !== null) throw new Error('Rooftop encode stopped')
        if (!proc.stdin.write(Buffer.from(jpeg, 'base64'))) await once(proc.stdin, 'drain')
      }
      if (frame % 96 === 0) process.stdout.write(`Image ${frame}/576\n`)
    }
    proc.stdin.end()
    if ((await done)[0] !== 0) throw new Error('Rooftop encode failed')
    await rename(pending, file)
  } finally {
    proc.stdin.end()
    await done
    await rm(pending, { force: true })
  }
}

async function capture(server, file) {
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
    await page.goto(`http://127.0.0.1:${port}/${demo}?capture&width=${width}`)
    await page.waitForFunction(() => window.rooftop, undefined, { timeout: 20_000 })
    await renderClip(page, file)
    if (errors.length) throw new Error(errors.join('\n'))
  } finally {
    await browser.close()
  }
}

let server
try {
  await mkdir(output, { recursive: true })
  server = await createServer({
    root,
    configFile: false,
    publicDir: false,
    cacheDir: path.join(scratch, 'vite'),
    css: { postcss: { plugins: [] } },
    resolve: { alias: { $lib: path.join(root, 'src/lib') } },
    optimizeDeps: { entries: [demo] },
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    logLevel: 'error',
  })
  await server.listen()
  const file = path.join(output, 'Meteor-City-Le-Toit-Au-Couchant.mp4')
  await capture(server, file)
  process.stdout.write(file + '\n')
} finally {
  await server?.close()
  await rm(scratch, { recursive: true, force: true })
}
