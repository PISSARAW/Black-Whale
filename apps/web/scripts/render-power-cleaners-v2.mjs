import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { finishedV4, revision4 } from './power-cleaners-v4-edit.mjs'
import { polishedV5, revision5 } from './power-cleaners-v5-edit.mjs'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(web, '../../output/sarasa')
const entry = 'demos/sarasa/power-cleaners/production/tokyoland.html'
const args = process.argv.slice(2)
const finish = args.includes('--finish')
const polishV5 = args.includes('--polish-v5')
const version = args.includes('--v5') ? 5 : finish || args.includes('--v4') ? 4 : 2
const reworkV5 = args.includes('--rework-v5')
const reworkRanges = [
  { name: 'rework-park', start: 0, end: 31 },
  { name: 'rework-park', start: 75, end: 85 },
  { name: 'rework-ridge', start: 97, end: 135 },
  { name: 'rework-fight', start: 142, end: 153 },
  { name: 'rework-fight', start: 180, end: 214 },
]
const revision = reworkV5
  ? { ...polishedV5, ranges: reworkRanges }
  : polishV5
    ? polishedV5
    : version === 5
      ? revision5
      : finish
        ? finishedV4
        : revision4
const final = path.join(
  output,
  'Mighty-Sweepin-Power-Cleaners-Graffino-Animatique-V' + version + '-Kokoro-EN.mp4',
)
const option = (name) => (args.includes(name) ? path.resolve(args[args.indexOf(name) + 1]) : null)
const previews = option('--preview')
const audioDirectory = option('--prepared-audio')
const silentOutput = option('--picture-only')
const scratch = await mkdtemp(
  path.join(process.env.GRAFFINO_SCRATCH || os.tmpdir(), 'cleaners-graffino-v' + version + '-'),
)
const sound = audioDirectory ?? scratch
const draft = path.join(scratch, 'animatique.mp4')
const fps = 24
const keyRate = finish ? 24 : 12
const fullDuration = version >= 4 ? revision.duration : 220
const extent = args.includes('--range')
  ? args[args.indexOf('--range') + 1].split(',').map(Number)
  : [0, fullDuration]
const duration = extent[1] - extent[0]

const ordinary = (name, start, end) => ({
  name,
  start,
  end,
  source: [
    [start, 0],
    [end, 20],
  ],
})
const cutRanges =
  version >= 4
    ? revision.ranges
    : [
        ordinary('opening', 0, 22),
        ordinary('trap', 22, 44),
        ordinary('chase', 44, 68),
        ordinary('cliff', 68, 91),
        ordinary('reveal', 91, 115),
        {
          name: 'return',
          start: 115,
          end: 130.5,
          source: [
            [115, 0],
            [121, 7],
            [126, 12],
            [130.5, 17.68],
          ],
        },
        {
          name: 'assemble',
          start: 130.5,
          end: 131.833333,
          source: [
            [130.5, 1.4],
            [131.833333, 3.19],
          ],
        },
        { name: 'action', start: 131.833333, end: 136.166667 },
        {
          name: 'return',
          start: 136.166667,
          end: 137,
          source: [
            [136.166667, 17.9],
            [137, 19.55],
          ],
        },
        { name: 'action', start: 137, end: 192 },
        {
          name: 'fusion',
          start: 192,
          end: 212.25,
          source: [
            [192, 0],
            [196.2, 3.58],
            [203.95, 7.72],
            [212.25, 13.34],
          ],
        },
        { name: 'action', start: 212.25, end: duration },
      ]
const ranges = cutRanges
  .filter((shot) => shot.end > extent[0] && shot.start < extent[1])
  .map((shot) => ({
    ...shot,
    start: Math.max(shot.start, extent[0]),
    end: Math.min(shot.end, extent[1]),
  }))
const encodedDuration = reworkV5
  ? ranges.reduce((sum, range) => sum + range.end - range.start, 0)
  : duration
const previewTimes =
  version >= 4
    ? revision.previewTimes
    : [
        0, 1.5, 6, 11.9, 17, 25, 30, 42, 49, 56, 65, 72, 81, 87, 97, 109, 113, 123, 129, 132.4,
        133.6, 134.35, 135.2, 136.5, 137.33, 138.9, 140.9, 141.7, 143.9, 144.8, 147.85, 150.25,
        152.8, 155.2, 156.5, 158.3, 161.1, 163.5, 164.05, 164.45, 165, 166.7, 170.4, 176.15, 179.85,
        185.5, 190.1, 193.42, 199.3, 204, 207.8, 211.8, 216.45, 219.6,
      ]

function mappedTime(range, time) {
  if (!range.source) return 0
  const index = Math.max(0, range.source.findIndex(([end]) => end > time) - 1)
  const [[start, from], [end, to]] = range.source.slice(index, index + 2)
  const source = fps * (from + ((time - start) / (end - start)) * (to - from))
  const frame = polishV5 ? source : Math.round(source)
  return range.name === 'action' || range.name === 'plot' ? frame : Math.min(20 * fps - 1, frame)
}

async function prepareSound() {
  if (audioDirectory) return
  const shared = '/tmp/black-whale-level-zero-tts/env/bin/python'
  const python = process.env.KOKORO_PYTHON ?? (existsSync(shared) ? shared : 'python3')
  const processSound = spawn(
    python,
    [path.join(web, 'scripts/power-cleaners-v' + version + '-sound.py'), sound],
    { stdio: 'inherit' },
  )
  if ((await once(processSound, 'close'))[0] !== 0) throw new Error('La synthèse Kokoro a échoué')
}

async function visit(browser, url, track) {
  const page = await browser.newPage({
    viewport: { width: finish ? 1280 : 960, height: finish ? 720 : 540 },
  })
  let failure
  page.on('pageerror', (error) => {
    failure = error
  })
  await page.goto(url)
  await page.waitForFunction(
    () => window.tokyoland || document.querySelector('vite-error-overlay'),
    { timeout: 20000 },
  )
  if (failure) throw failure
  await page.evaluate((mouths) => window.tokyoland.load(mouths), track)
  return page
}

async function renderRange(page, range, onImages) {
  const times = previews
    ? previewTimes.filter((t) => t >= range.start && t < range.end)
    : Array.from(
        { length: Math.round(range.end * keyRate) - Math.round(range.start * keyRate) },
        (_, index) => (Math.round(range.start * keyRate) + index) / keyRate,
      )
  for (let offset = 0; offset < times.length; offset += 8) {
    const marks = times.slice(offset, offset + 8)
    const frames = marks.map((time) => [mappedTime(range, time), Math.round(time * fps)])
    const data = await page.evaluate(
      (frames) => frames.map(([source, time]) => window.tokyoland.dubbed(source, time)),
      frames,
    )
    await onImages(
      data.map((value) => Buffer.from(value, 'base64')),
      marks,
    )
  }
}

async function walk(browser, server, { track, onImages }) {
  const port = server.httpServer.address().port
  const pageCache = new Map()
  try {
    for (const range of ranges) {
      if (!pageCache.has(range.name)) {
        const url = new URL(entry, 'http://127.0.0.1:' + port)
        url.searchParams.set(range.name, '')
        url.searchParams.set('v2', range.name)
        if (version >= 4) url.searchParams.set('v4', '1')
        if (version === 5) url.searchParams.set('v5', '1')
        if (polishV5) url.searchParams.set('polish-v5', '1')
        if (finish) url.searchParams.set('finish', '1')
        pageCache.set(range.name, await visit(browser, url.href, track))
      }
      const page = pageCache.get(range.name)
      await renderRange(page, range, onImages)
      if (!ranges.some((next) => next.start >= range.end && next.name === range.name)) {
        await page.close()
        pageCache.delete(range.name)
      }
      console.log('Image · ' + (range.name + ' ' + range.end.toFixed(2) + ' / ' + duration + ' s'))
    }
  } finally {
    await Promise.all([...pageCache.values()].map((page) => page.close()))
  }
}

function openEncoder() {
  const withAudio = silentOutput
    ? ['-map', '0:v:0']
    : [
        '-i',
        path.join(sound, 'sound.wav'),
        '-i',
        path.join(sound, 'captions.srt'),
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-map',
        '2:s:0',
      ]
  const loudness =
    version === 5 ? 'loudnorm=I=-18:TP=-2.6:LRA=11,volume=-0.3dB' : 'loudnorm=I=-18:TP=-1.7:LRA=11'
  const soundCodec = silentOutput
    ? []
    : [
        '-af',
        loudness,
        '-ar',
        '48000',
        '-c:a',
        'aac',
        '-b:a',
        '224k',
        '-c:s',
        'mov_text',
        '-metadata:s:a:0',
        'language=eng',
        '-metadata:s:s:0',
        'language=eng',
      ]
  return spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-nostdin',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(keyRate),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      ...withAudio,
      '-t',
      String(encodedDuration),
      '-vf',
      'scale=in_range=full:out_range=tv,format=yuv420p,fps=24',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      polishV5 ? '20' : '18',
      '-color_range',
      'tv',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      ...soundCodec,
      '-movflags',
      '+faststart',
      '-metadata',
      "title=Mighty Sweepin' Power Cleaners – Graffino V" + version,
      draft,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
}

async function movie(browser, server) {
  const track = JSON.parse(await readFile(path.join(sound, 'mouths.json'), 'utf8'))
  const encoder = openEncoder()
  encoder.stdin.on('error', () => {})
  const finished = once(encoder, 'close')
  try {
    await walk(browser, server, {
      track,
      onImages: (images) =>
        new Promise((resolve, reject) => {
          encoder.stdin.write(Buffer.concat(images), (error) => (error ? reject(error) : resolve()))
        }),
    })
    encoder.stdin.end()
    if ((await finished)[0] !== 0) throw new Error('L’encodage vidéo a échoué')
    await mkdir(output, { recursive: true })
    await rename(draft, silentOutput ?? final)
    console.log(silentOutput ?? final)
  } catch (error) {
    encoder.stdin.destroy()
    encoder.kill()
    await finished
    throw error
  }
}

const server = await createServer({
  root: web,
  configFile: false,
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  logLevel: 'error',
  server: { host: '127.0.0.1', watch: null },
})
try {
  await Promise.all([previews ? null : prepareSound(), server.listen()])
  const browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    if (previews) {
      await mkdir(previews, { recursive: true })
      await walk(browser, server, {
        track: {},
        onImages: (images, marks) =>
          Promise.all(
            images.map((image, index) =>
              writeFile(
                path.join(
                  previews,
                  'frame-' + String(Math.round(marks[index] * 100)).padStart(5, '0') + '.jpg',
                ),
                image,
              ),
            ),
          ),
      })
    } else await movie(browser, server)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
