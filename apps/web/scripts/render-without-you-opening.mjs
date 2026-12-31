import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('..', import.meta.url))
const root = path.resolve(web, '../..')
const options = Object.fromEntries(process.argv.slice(2).map((arg) => arg.split('=')))
const catalog = JSON.parse(
  await readFile(
    new URL('../demos/without-you-opening/shots/catalog.json', import.meta.url),
    'utf8',
  ),
)
const shot = options['--shot']
if (shot !== undefined && !Object.hasOwn(catalog, shot)) throw Error(`Unknown shot: ${shot}`)
if (shot && options['--segment']) throw Error('Choose --shot or --segment.')
const titles = {
  '20-40': 'Without You - 00m20 to 00m40 - EN - V1.mp4',
  '40-60': 'Without You - 00m40 to 01m00 - EN - V1.mp4',
  '60-80': 'Without You - 01m00 to 01m20 - EN - V1.mp4',
  '80-100': 'Without You - 01m20 to 01m40 - EN - V1.mp4',
  '100-120': 'Without You - 01m40 to 02m00 - EN - V1.mp4',
  '120-140': 'Without You - 02m00 to 02m20 - EN - V1.mp4',
  '140-160': 'Without You - 02m20 to 02m40 - EN - V1.mp4',
  '160-180': 'Without You - 02m40 to 03m00 - EN - V1.mp4',
  '180-200': 'Without You - 03m00 to 03m20 - EN - V1.mp4',
  '200-220': 'Without You - 03m20 to 03m40 - EN - V1.mp4',
  '220-240': 'Without You - 03m40 to 04m00 - EN - V1.mp4',
  '240-260': 'Without You - 04m00 to 04m20 - EN - V1.mp4',
  '260-280': 'Without You - 04m20 to 04m40 - EN - V1.mp4',
  '280-300': 'Without You - 04m40 to 05m00 - EN - V1.mp4',
  '300-320': 'Without You - 05m00 to 05m20 - EN - V1.mp4',
  '320-340': 'Without You - 05m20 to 05m40 - EN - V1.mp4',
  '340-360': 'Without You - 05m40 to 06m00 - EN - V1.mp4',
  '360-380': 'Without You - 06m00 to 06m20 - EN - V1.mp4',
  '380-400': 'Without You - 06m20 to 06m40 - EN - V1.mp4',
  '400-420': 'Without You - 06m40 to 07m00 - EN - V1.mp4',
  '420-440': 'Without You - 07m00 to 07m20 - EN - V1.mp4',
  '440-460': 'Without You - 07m20 to 07m40 - EN - V1.mp4',
  '460-480': 'Without You - 07m40 to 08m00 - EN - V1.mp4',
  '480-500': 'Without You - 08m00 to 08m20 - EN - V1.mp4',
  '500-520': 'Without You - 08m20 to 08m40 - EN - V1.mp4',
  '520-540': 'Without You - 08m40 to 09m00 - EN - V1.mp4',
  '540-560': 'Without You - 09m00 to 09m20 - EN - V1.mp4',
  '560-580': 'Without You - 09m20 to 09m40 - EN - V1.mp4',
  '580-600': 'Without You - 09m40 to 10m00 - EN - V1.mp4',
  '600-620': 'Without You - 10m00 to 10m20 - EN - V1.mp4',
  '620-640': 'Without You - 10m20 to 10m40 - EN - V1.mp4',
  '640-660': 'Without You - 10m40 to 11m00 - EN - V1.mp4',
  '660-680': 'Without You - 11m00 to 11m20 - EN - V1.mp4',
  '680-700': 'Without You - 11m20 to 11m40 - EN - V1.mp4',
  'two-kachos': 'Without You - Les deux Kacho.mp4',
  'empty-door': 'Without You - La porte était vide.mp4',
  'steel-sound': 'Without You - La caméra suit le son à travers l’acier.mp4',
  'two-horizons': 'Without You - Une porte, deux horizons.mp4',
  'future-reflection': 'Without You - Quatre secondes dans la vitre.mp4',
  'keeney-two-times': 'Without You - Les deux temps de Keeney.mp4',
  'rolling-stairs': 'Without You - L’escalier se déroule sous ses pieds.mp4',
  '700-720': 'Without You - 11m40 to 12m00 - EN - V1.mp4',
  '720-740': 'Without You - 12m00 to 12m20 - EN - V1.mp4',
  '740-760': 'Without You - 12m20 to 12m40 - EN - V1.mp4',
  '760-780': 'Without You - 12m40 to 13m00 - EN - V1.mp4',
  '780-800': 'Without You - 13m00 to 13m20 - EN - V1.mp4',
  '800-820': 'Without You - 13m20 to 13m40 - EN - V1.mp4',
  '820-840': 'Without You - 13m40 to 14m00 - EN - V1.mp4',
  '840-860': 'Without You - 14m00 to 14m20 - EN - V1.mp4',
  '860-880': 'Without You - 14m20 to 14m40 - EN - V1.mp4',
  '880-900': 'Without You - 14m40 to 15m00 - EN - V1.mp4',
  '900-920': 'Without You - 15m00 to 15m20 - EN - V1.mp4',
  '920-1072': 'Without You - 15m20 to 17m52 - EN - V1.mp4',
  '1072-1340': 'Without You - 17m52 to 22m20 - EN - V1.mp4',
}
const segment = Object.hasOwn(titles, options['--segment']) ? options['--segment'] : 'opening'
const width = Number(options['--width'] ?? 1920)
const work = options['--work']
if (options['--frames'] && !options['--output']) throw Error('Pass --output for a frame interval.')
if (!work) throw Error('Pass the English soundtrack directory with --work.')
const scratch = await mkdtemp(path.join(tmpdir(), 'without-you-opening-'))
const target = `/demos/without-you-opening/${shot ? 'shots/' : ''}index.html`
const shotPage =
  shot && (await readFile(path.join(web, target), 'utf8')).replace('__shot__.ts', `${shot}.ts`)
const server = await createServer({
  configFile: false,
  root: web,
  cacheDir: path.join(scratch, 'vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  plugins: shot
    ? [
        {
          name: 'without-you-shot-entry',
          configureServer(vite) {
            vite.middlewares.use(target, (_request, response) => {
              response.setHeader('Content-Type', 'text/html; charset=utf-8')
              response.end(shotPage)
            })
          },
        },
      ]
    : [],
  ...(!shot && { optimizeDeps: { entries: [target.slice(1)], holdUntilCrawlEnd: false } }),
  server: { fs: { allow: [root] }, host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})

function selectedFrames({ fps, duration }) {
  const maximum = Math.round(duration * fps)
  const partial = options['--frames']
  const [first, last] = partial ? partial.split(':').map(Number) : [0, maximum]
  if (
    !Number.isInteger(first) ||
    !Number.isInteger(last) ||
    first < 0 ||
    last > maximum ||
    first >= last
  ) {
    throw Error('Expected --frames to be a start:end interval within the selected scene.')
  }
  return { partial, first, last, fps }
}
async function movieTracks(partial) {
  const subtitleFile = path.join(work, 'en.srt')
  const hasSubtitles =
    !partial && Boolean((await readFile(subtitleFile, 'utf8').catch(() => '')).trim())
  const sound = partial ? [] : ['-i', path.join(work, 'mix.wav')]
  const streams = partial ? ['-map', '0:v'] : ['-map', '0:v', '-map', '1:a']
  const audio = partial ? [] : ['-c:a', 'aac', '-b:a', '256k', '-metadata:s:a:0', 'language=eng']
  return { subtitleFile, hasSubtitles, sound, streams, audio }
}
async function startMovieEncoder(destination, { partial, first, last, fps }) {
  const { subtitleFile, hasSubtitles, sound, streams, audio } = await movieTracks(partial)
  return spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      partial ? '-n' : '-y',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      ...sound,
      ...(hasSubtitles ? ['-i', subtitleFile] : []),
      ...streams,
      ...(hasSubtitles ? ['-map', '2:s'] : []),
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-preset',
      'veryfast',
      '-crf',
      '17',
      ...(shot ? ['-threads', '3'] : []),
      ...(partial ? ['-video_track_timescale', '12288'] : []),
      ...audio,
      ...(shot && !partial ? ['-af', 'apad', '-t', String((last - first) / fps)] : []),
      ...(hasSubtitles
        ? ['-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-disposition:s:0', '0']
        : []),
      '-movflags',
      '+faststart',
      destination,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
}
async function picture(page, destination, timing) {
  const selection = selectedFrames(timing)
  const { first, last, fps } = selection
  const encoder = await startMovieEncoder(destination, selection)
  const done = once(encoder, 'close')
  encoder.stdin.on('error', () => {})
  try {
    for (let frame = first; frame < last; frame += 8) {
      const images = await page.evaluate(
        ([start, count]) => Array.from({ length: count }, (_, i) => window.film.jpeg(start + i)),
        [frame, Math.min(8, last - frame)],
      )
      for (const image of images) {
        if (!encoder.stdin.write(Buffer.from(image, 'base64'))) {
          await Promise.race([
            once(encoder.stdin, 'drain'),
            done.then(([status]) => {
              throw Error('Frame encoder exited with status ' + status)
            }),
          ])
        }
      }
      if ((frame - first) % (4 * fps) === 0)
        console.log(`Picture ${(frame - first) / fps} / ${(last - first) / fps} s`)
    }
    encoder.stdin.end()
    const [status] = await done
    if (status !== 0) throw Error('FFmpeg exited with status ' + status)
  } finally {
    if (encoder.exitCode === null) encoder.kill()
  }
}

let browser
try {
  await server.listen()
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage()
  const errors = []
  const moduleErrors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400 && response.request().resourceType() === 'script') {
      moduleErrors.push(`${response.status()} ${response.url()}`)
    }
  })
  await page.goto(
    `http://127.0.0.1:${server.httpServer.address().port}${target}?capture&width=${width}&${shot ? `shot=${shot}` : `segment=${segment}`}`,
    { waitUntil: shot ? 'domcontentloaded' : 'commit', timeout: shot ? 85000 : 30000 },
  )
  await page
    .waitForFunction(() => window.film, null, { timeout: 60000 })
    .catch((err) => {
      throw Error([...errors, ...moduleErrors].join('\n') || err.message)
    })
  const timing = await page.evaluate(() => ({
    fps: window.film.fps,
    duration: window.film.duration,
  }))
  const cues = JSON.parse(await readFile(path.join(work, 'speech.json'), 'utf8').catch(() => '[]'))
  await page.evaluate((cues) => window.film.setSpeech?.(cues), cues)
  if (options['--stills']) {
    for (const time of options['--stills'].split(',')) {
      const image = await page.evaluate(
        (frame) => window.film.jpeg(frame),
        Math.round(Number(time) * timing.fps),
      )
      await writeFile(path.join(work, `shot-${time}.jpg`), Buffer.from(image, 'base64'))
    }
  } else {
    const name = shot
      ? `${shot}.mp4`
      : (titles[segment] ?? 'Without You - Opening 20 Seconds - EN - V2.mp4')
    const file = options['--output']
      ? path.resolve(options['--output'])
      : path.join(root, 'output/without-you-opening', name)
    await mkdir(path.dirname(file), { recursive: true })
    const pending = shot ? `${file}.${process.pid}.mp4` : file
    try {
      await picture(page, pending, timing)
      if (errors.length) throw Error(errors.join('\n'))
      if (shot) await rename(pending, file)
    } finally {
      if (shot) await rm(pending, { force: true })
    }
    console.log(file)
  }
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  await browser?.close()
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
