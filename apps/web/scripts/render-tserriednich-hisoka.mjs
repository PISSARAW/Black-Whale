import assert from 'node:assert/strict'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const root = path.resolve(web, '../..')
const opening = process.argv.includes('--opening')
const following = process.argv.includes('--continuation')
const diverging = process.argv.includes('--divergence')
const escaping = process.argv.includes('--escape')
const revised = process.argv.includes('--revised')
const cinema = process.argv.includes('--cinema')
const take = cinema
  ? 'kokoro'
  : revised
    ? 'revised'
    : escaping
      ? 'escape'
      : diverging
        ? 'divergence'
        : following
          ? 'continuation'
          : opening
            ? 'opening'
            : ''
const output = process.env.CASINO_FILM_OUTPUT ?? path.join(root, 'output/tserriednich-hisoka', take)
const entry = 'demos/fighting-tserriednich-hisoka/index.html'
const stills = process.argv.includes('--stills')
const width = Number(process.env.CASINO_FILM_WIDTH ?? (stills ? 960 : 1920))
const score = path.join(root, 'Musique/Le dernier jeton.mp3')
const suffixByTake = {
  kokoro: '-Kokoro-EN',
  revised: '-Manga-Cut-EN',
  escape: '-60-80s-EN',
  divergence: '-40-60s-EN',
  continuation: '-20-40s-EN',
  opening: '-Opening-20s-EN',
  '': '-EN',
}
const musicByTake = {
  revised: '[2:a]volume=0.075,afade=t=in:st=6:d=3.7,afade=t=out:st=75.5:d=4.35[music]',
  escape: [
    '[2:a]asplit=2[carry][chase]',
    '[carry]volume=0.12,afade=t=out:st=16.47:d=2.26,atrim=start=18:end=20,asetpts=PTS-STARTPTS[seam]',
    '[chase]volume=0.11,afade=t=in:st=4.9:d=6.2,afade=t=out:st=17.6:d=2.2[shaft]',
    '[shaft][seam]amix=inputs=2:duration=first:normalize=0[music]',
  ].join(';'),
  divergence: [
    '[2:a]asplit=2[bed][echo]',
    '[bed]volume=0.12,afade=t=in:st=1.1:d=1.1,afade=t=out:st=11.8:d=1.2[room]',
    '[echo]volume=0.12,afade=t=in:st=4.1:d=3.6,afade=t=out:st=16.47:d=2.26,atrim=start=11:end=18,asetpts=PTS-STARTPTS,adelay=13000:all=1[replay]',
    '[room][replay]amix=inputs=2:duration=first:normalize=0[music]',
  ].join(';'),
  continuation: '[2:a]volume=0.12,afade=t=in:st=4.1:d=3.6,afade=t=out:st=16.47:d=2.26[music]',
  opening: '[2:a]volume=0.12,afade=t=in:st=7.05:d=2.5,afade=t=out:st=16.2:d=0.8[music]',
  '': '[2:a]volume=0.17,afade=t=in:d=2.2,afade=t=out:st=25.8:d=1.2[music]',
}
await mkdir(output, { recursive: true })

function command(program, args) {
  return spawn(program, args, { stdio: ['pipe', 'inherit', 'inherit'] })
}

async function stillFrames(page, fps) {
  const marks = cinema
    ? [
        4.21, 9.54, 14.58, 16.77, 18.3, 20.65, 21.36, 22.74, 23.26, 23.43, 24.63, 26.96, 27.23,
        27.48, 27.94, 28.22, 29.8, 30.58, 30.95, 31.25, 32.63, 32.94, 33.92, 36.12, 36.34, 36.56,
        36.79, 37.24, 39.88, 40.24, 40.54, 40.79, 41.92, 42.23, 42.5, 46.13, 47.97, 50.3, 53.1,
        55.02, 57.28, 58.46, 61.24, 62.94, 65.56, 68.48, 69.82, 72.62, 74.39, 77.6,
      ]
    : revised
      ? [
          2.1, 4.39, 9.5, 13.92, 14.72, 16.76, 18.11, 22.99, 25.48, 25.9, 27.84, 29.66, 31.72,
          33.86, 34.06, 34.48, 35.66, 36.75, 38.67, 40.16, 41.88, 43.44, 44.35, 46.2, 49.87, 53.31,
          55.82, 56.12, 56.24, 57, 58.22, 58.61, 59.7, 61.17, 64.7, 66.2, 69.4, 70.3, 72.15, 74.08,
          77.2,
        ]
      : escaping
        ? [
            0, 0.8, 2.65, 3.64, 4.42, 5.33, 6.23, 7.2, 8.6, 9.36, 10.61, 11.47, 12.38, 13.45, 14.06,
            15.1, 16.11, 17.22, 18.61, 19.3,
          ]
        : diverging
          ? [
              0, 1.08, 2.2, 3.42, 3.62, 4.75, 5.42, 6.57, 7.89, 8.83, 9.85, 12.0, 13.0, 13.5, 15.32,
              16.17, 16.83, 17.98, 19.45,
            ]
          : following
            ? [
                0, 1.12, 1.84, 2.78, 3.83, 4.89, 6.4, 8.24, 9.52, 10.62, 11.77, 13.55, 14.18, 14.91,
                15.65, 16.61, 17.34, 19.5,
              ]
            : opening
              ? [
                  0.83, 1.7, 2.45, 4.75, 6.9, 8.7, 10.95, 12.2, 14.65, 16.54, 16.96, 17.04, 18.5,
                  19.65,
                ]
              : [
                  0.8, 2.6, 4.05, 5.6, 7, 8.4, 9.2, 10.54, 10.91, 11.9, 13.95, 15.28, 16.85, 18.12,
                  18.44, 19.2, 20.83, 22.82, 24.5, 25.75,
                ]
  for (const t of marks) {
    const bytes = await shot(page, Math.round(t * fps))
    await writeFile(path.join(output, `reperage-${t.toFixed(2)}.jpg`), bytes)
  }
}

async function shot(page, frame) {
  const data = await page.evaluate((index) => window.film.jpeg(index), frame)
  return Buffer.from(data, 'base64')
}

async function cinemaTracks(page, sound) {
  const face = path.join(output, 'mouth.json')
  if (!process.argv.includes('--reuse-mix')) {
    const shared = '/tmp/black-whale-level-zero-tts/env/bin/python'
    const interpreter =
      process.env.CASINO_KOKORO_PYTHON ?? (existsSync(shared) ? shared : 'python3')
    const audio = command(interpreter, [
      path.join(web, 'scripts/tserriednich-hisoka-cinema-audio.py'),
      sound,
      face,
    ])
    assert.equal((await once(audio, 'close'))[0], 0)
  }
  const voices = JSON.parse(await readFile(face, 'utf8'))
  assert.equal(voices.hisoka.length, 1920)
  await page.evaluate((profiles) => window.film.voice(profiles), voices)
}

async function mixTracks(page, sound) {
  if (cinema) return cinemaTracks(page, sound)
  const audio = command('python3', [
    path.join(web, 'scripts/tserriednich-hisoka-audio.py'),
    sound,
    ...(take ? [`--${take}`] : []),
  ])
  assert.equal((await once(audio, 'close'))[0], 0)
}

function mediaMix() {
  if (cinema) return ['-filter_complex', '[1:a]loudnorm=I=-18:TP=-1.8:LRA=8[a]']
  return [
    '-i',
    score,
    '-filter_complex',
    `${musicByTake[take]};[1:a][music]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.94:level=0[a]`,
  ]
}

function videoEncoder() {
  return cinema && process.platform === 'darwin'
    ? ['-c:v', 'h264_videotoolbox', '-b:v', '16M', '-maxrate', '24M', '-g', '48']
    : ['-c:v', 'libx264', '-preset', 'fast', '-crf', '16']
}

async function encode(page, fps, duration) {
  const sound = path.join(output, 'ambiance.wav')
  await mixTracks(page, sound)
  const destination = path.join(
    output,
    `Tserriednich-vs-Hisoka-Swamp-Ball${suffixByTake[take]}.mp4`,
  )
  const pending = path.join(output, 'render.mp4')
  const video = command('ffmpeg', [
    '-hide_banner',
    '-loglevel',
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
    '-i',
    sound,
    ...mediaMix(),
    '-map',
    '0:v:0',
    '-map',
    '[a]',
    ...videoEncoder(),
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '256k',
    '-ar',
    '48000',
    '-t',
    String(duration),
    '-metadata:s:a:0',
    'language=eng',
    '-movflags',
    '+faststart',
    pending,
  ])
  const encoded = once(video, 'close')
  video.stdin.on('error', () => {})
  try {
    for (let frame = 0; frame < fps * duration; frame++) {
      const bytes = await shot(page, frame)
      assert.equal(video.exitCode, null, 'FFmpeg stopped mid-render')
      if (!video.stdin.write(bytes)) await once(video.stdin, 'drain')
      if (frame % (fps * 4) === 0) process.stdout.write(`Image ${frame}/${fps * duration}\n`)
    }
  } finally {
    video.stdin.end()
  }
  assert.equal((await encoded)[0], 0, 'FFmpeg could not complete the film')
  await rename(pending, destination)
  process.stdout.write(destination + '\n')
}

const server = await createServer({
  root: web,
  configFile: false,
  publicDir: false,
  css: { postcss: { plugins: [] } },
  cacheDir: path.join(output, stills ? '.vite-preview' : '.vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  optimizeDeps: { entries: [entry] },
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})
await server.listen()
let browser
try {
  browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  const page = await browser.newPage({
    viewport: { width, height: Math.round((width * 9) / 32) * 2 },
  })
  const problems = []
  page.on('pageerror', (problem) => {
    problems.push(problem.message)
    process.stderr.write(problem.message + '\n')
  })
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`
  const mode = cinema ? 'cinema' : take
  await page.goto(`${origin}/${entry}?capture&width=${width}${mode ? `&${mode}` : ''}`, {
    waitUntil: 'domcontentloaded',
    timeout: 120_000,
  })
  await page.waitForFunction(() => window.film, undefined, { timeout: 120_000 })
  const { fps, duration, aspect } = await page.evaluate(() => ({
    fps: window.film.fps,
    duration: window.film.duration,
    aspect: window.film.width / window.film.height,
  }))
  assert.ok(Math.abs(aspect - 16 / 9) < 0.01, 'Expected a landscape 16:9 frame')
  if (cinema) {
    const cues = JSON.parse(
      await readFile(path.join(web, 'demos/fighting-tserriednich-hisoka/cinemaCues.json'), 'utf8'),
    )
    assert.equal(duration, cues.duration, 'Expected the complete cinema edit')
  }
  if (stills) await stillFrames(page, fps)
  else await encode(page, fps, duration)
  assert.deepEqual(problems, [])
} finally {
  await browser?.close()
  await server.close()
}
