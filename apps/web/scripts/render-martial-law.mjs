import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { createSoundtrack } from './martial-law-audio.mjs'

const web = fileURLToPath(new URL('..', import.meta.url))
const root = path.resolve(web, '../..')
const output = process.env.MARTIAL_LAW_OUTPUT ?? path.join(root, 'output/martial-law')
const inspect = process.argv.includes('--inspect')
const pagePath = '/demos/martial-law/index.html'
const fps = 24
const work = await mkdtemp(path.join(tmpdir(), 'martial-law-'))
const server = await createServer({
  configFile: false,
  root: web,
  cacheDir: path.join(work, 'vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  optimizeDeps: { entries: [pagePath.slice(1)], holdUntilCrawlEnd: false },
  server: { fs: { allow: [root] }, host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const address = server.httpServer.address()
  await page.goto(`http://127.0.0.1:${address.port}${pagePath}`)
  await page.waitForFunction(() => window.martialLawFilm, undefined, { timeout: 90_000 })
  assert.deepEqual(errors, [])
  return page
}

async function sample(page, index, progress) {
  const encoded = await page.evaluate(
    ({ index, progress }) => window.martialLawFilm.capture(index, progress, true),
    { index, progress },
  )
  await writeFile(
    path.join(output, `plan-${String(index + 1).padStart(2, '0')}.jpg`),
    Buffer.from(encoded, 'base64'),
  )
}

function encode(draft, { audio, duration }) {
  const encoder = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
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
      '-vf',
      'scale=1920:1080:flags=lanczos,format=yuv420p',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '17',
      '-threads',
      '4',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-t',
      String(duration),
      '-movflags',
      '+faststart',
      draft,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  return encoder
}

async function renderShot(page, encoder, { index, duration, take }) {
  const frames = duration * fps
  for (let from = 0; from < frames; from += 6) {
    const batch = await page.evaluate(
      ({ index, from, fps, frames, take }) => {
        return Array.from({ length: Math.min(6, frames - from) }, (_, offset) => {
          const frame = from + offset
          const at = frame / fps
          const subtitle = take && at >= take.start && at <= take.end + 0.15
          return window.martialLawFilm.capture(index, frame / (frames - 1), Boolean(subtitle))
        })
      },
      { index, from, fps, frames, take },
    )
    for (const jpeg of batch) {
      if (!encoder.stdin.write(Buffer.from(jpeg, 'base64'))) await once(encoder.stdin, 'drain')
    }
  }
}

async function render(page, cues, soundtrack) {
  const draft = path.join(output, '.rendering.mp4')
  const movie = path.join(output, '14h15-Loi-martiale.mp4')
  const encoder = encode(draft, soundtrack)
  const finished = once(encoder, 'close')
  try {
    for (const [index, cue] of cues.entries()) {
      await renderShot(page, encoder, {
        index,
        duration: cue.duration,
        take: soundtrack.takes[index],
      })
      process.stdout.write(`Plan ${index + 1}/${cues.length} rendu\n`)
    }
    encoder.stdin.end()
    assert.equal((await finished)[0], 0, 'Échec de l’encodage FFmpeg')
    await rename(draft, movie)
    process.stdout.write(`${movie}\n`)
  } finally {
    if (encoder.exitCode === null) encoder.kill()
    await rm(draft, { force: true })
  }
}

let browser
try {
  await mkdir(output, { recursive: true })
  await server.listen()
  browser = await chromium.launch({
    channel: 'chrome',
    args: ['--use-angle=metal', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  const page = await openPage(browser)
  const cues = await page.evaluate(() => window.martialLawFilm.cues)
  const soundtrack = await createSoundtrack(cues, work)
  if (inspect) {
    for (const [index] of cues.entries()) await sample(page, index, 0.48)
    process.stdout.write(
      `${cues.length} plans et ${soundtrack.duration} secondes, voix comprises.\n`,
    )
  } else await render(page, cues, soundtrack)
} finally {
  await browser?.close()
  await server.close()
  await rm(work, { recursive: true, force: true })
}
