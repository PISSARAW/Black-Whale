import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { openingWind, scoreWithTail, softenedOpening } from './power-cleaners-score.mjs'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(web, '../../output/sarasa')
const production = path.join(output, 'Power-Cleaners-Production')
const music = path.join(output, 'music/Power Cleaners.wav')
const entry = 'demos/sarasa/power-cleaners/production/cinema.html'
const v10 = process.argv.includes('--tour-v10')
const v9 = v10 || process.argv.includes('--tour-v9')
const v8 = v9 || process.argv.includes('--tour-v8')
const v7 = v8 || process.argv.includes('--tour-v7')
const v6 = v7 || process.argv.includes('--tour-v6')
const v5 = v6 || process.argv.includes('--tour-v5')
const v4 = v5 || process.argv.includes('--tour-v4')
const v3 = v4 || process.argv.includes('--tour-v3')
const revision = v3 || process.argv.includes('--tour-revision')
const manga = process.argv.includes('--tour-manga')
const coda = process.argv.includes('--tour-coda')
const finale = process.argv.includes('--tour-finale')
const civils = process.argv.includes('--tour-civils')
const remix = civils || process.argv.includes('--tour-remix')
const group = process.argv.includes('--tour-group')
const suite = process.argv.includes('--tour-next')
const prologue =
  revision ||
  coda ||
  manga ||
  finale ||
  remix ||
  group ||
  suite ||
  process.argv.includes('--tour-opening')
const final = path.join(
  output,
  v10
    ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V10.mp4'
    : v9
      ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V9.mp4'
      : v8
        ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V8.mp4'
        : v7
          ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V7.mp4'
          : v6
            ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V6.mp4'
            : v5
              ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V5.mp4'
              : v4
                ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V4.mp4'
                : v3
                  ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V3.mp4'
                  : revision
                    ? 'Mighty-Sweepin-Power-Cleaners-00-52.875-V2.mp4'
                    : coda
                      ? 'Power-Cleaners-Tour-42.875-52.875-V1.mp4'
                      : manga
                        ? 'Power-Cleaners-Tour-Makuro-Clean-Powers-00-42.875.mp4'
                        : civils
                          ? 'Power-Cleaners-Tour-Civils-Manga-00-32.875.mp4'
                          : finale
                            ? 'Power-Cleaners-Tour-32.875-42.875-V1.mp4'
                            : remix
                              ? 'Power-Cleaners-Tour-Remontage-00-32.875-V2.mp4'
                              : group
                                ? 'Power-Cleaners-Tour-22.875-32.875-V1.mp4'
                                : suite
                                  ? 'Power-Cleaners-Tour-12.875-22.875-V2.mp4'
                                  : prologue
                                    ? 'Power-Cleaners-Tour-Ouverture-360-V4.mp4'
                                    : 'Power-Cleaners-Generique-3D-V1.mp4',
)
const temporary = path.join(output, `.Power-Cleaners-3D-${process.pid}.mp4`)
const scratch = await mkdtemp(path.join(os.tmpdir(), 'cleaners-cinema-'))
const preview = process.argv.includes('--preview')
const fps = 24
const width = 1280

const localMedia = {
  name: 'power-cleaners-local-media',
  configureServer(server) {
    server.middlewares.use('/production-media', (request, response, next) => {
      const file = request.url?.split('?')[0]
      if (file !== '/inventaire.json' && !/^\/Cases\/P[123]-0[1-9]\.glb$/.test(file ?? '')) {
        next()
        return
      }
      readFile(path.join(production, file.slice(1))).then(
        (buffer) => {
          response.setHeader(
            'Content-Type',
            file.endsWith('.json') ? 'application/json' : 'model/gltf-binary',
          )
          response.end(buffer)
        },
        (error) => {
          response.statusCode = error.code === 'ENOENT' ? 404 : 500
          response.end(String(error.message))
        },
      )
    })
  },
}

const server = await createServer({
  root: web,
  configFile: false,
  publicDir: false,
  cacheDir: path.join(scratch, 'vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  optimizeDeps: { entries: [entry] },
  plugins: [localMedia],
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})

async function capture(page, marks) {
  const values = await page.evaluate(async (times) => {
    const images = []
    for (const time of times) images.push(await window.cleanersCinema.jpeg(time))
    return images
  }, marks)
  return values.map((value) => Buffer.from(value, 'base64'))
}

function openingTrack(openingAudio, introExtension) {
  const score = v4
    ? scoreWithTail('1:a') + ';[score]'
    : v3
      ? [
          '[1:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit[body][end]',
          '[body]atrim=end_sample=2299920,asetpts=N/SR/TB[head]',
          '[end]atrim=start_sample=2298000,asetpts=N/SR/TB,atempo=1.4347826087,asetpts=N/SR/TB,apad[tail]',
          '[head][tail]acrossfade=ns=1920,atrim=end_sample=2436000,asetpts=N/SR/TB,afade=t=out:st=50.61:d=0.14[score]',
          '[score]',
        ].join(';')
      : '[1:a]'
  return openingAudio
    ? [
        '-f',
        'lavfi',
        '-i',
        `anoisesrc=color=pink:seed=17:d=${introExtension + 0.62}`,
        '-filter_complex',
        v10
          ? softenedOpening(introExtension)
          : `${score}adelay=${introExtension * 1000}:all=1[music];${openingWind(introExtension, v3)};[music][wind]amix=inputs=2:duration=first:normalize=0${v3 ? ',asetpts=N/SR/TB' : ''}[audio]`,
      ]
    : []
}

function previewName() {
  const versions = [
    [v9, 'v9'],
    [v8, 'v8'],
    [v7, 'v7'],
    [v6, 'v6'],
    [v5, 'v5'],
    [v4, 'v4'],
    [v3, 'v3'],
    [revision, 'revision'],
    [coda, 'coda'],
    [manga, 'manga'],
    [civils, 'civils'],
    [finale, 'finale'],
    [remix, 'remix'],
    [group, 'groupe'],
    [suite, 'suite'],
    [prologue, 'action'],
  ]
  return versions.find(([enabled]) => enabled)?.[1] ?? 'cinema'
}

async function encode(page, { start, stop }, introExtension) {
  const length = stop - start
  const openingAudio = introExtension && start === 0
  const audio = openingTrack(openingAudio, introExtension)
  const ffmpeg = spawn(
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
      ...(start ? ['-ss', String(start - introExtension)] : []),
      '-i',
      music,
      ...audio,
      '-map',
      '0:v:0',
      '-map',
      openingAudio ? '[audio]' : '1:a:0',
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
      '-t',
      String(length),
      ...(revision ? ['-metadata', "title=Mighty Sweepin' Power Cleaners"] : []),
      '-movflags',
      '+faststart',
      temporary,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const finished = once(ffmpeg, 'close')
  try {
    const frames = Math.round(length * fps)
    for (let cursor = 0; cursor < frames; cursor += 12) {
      const marks = Array.from(
        { length: Math.min(frames - cursor, 12) },
        (_, i) => start + (cursor + i) / fps,
      )
      const images = await capture(page, marks)
      await new Promise((resolve, reject) => {
        ffmpeg.stdin.write(Buffer.concat(images), (error) => (error ? reject(error) : resolve()))
      })
      if (cursor % (6 * fps) === 0) process.stdout.write(`Rendu à ${cursor / fps} s\n`)
    }
    ffmpeg.stdin.end()
    if ((await finished)[0] !== 0) throw new Error('L’encodage vidéo a échoué')
    await rename(temporary, final)
    process.stdout.write(final + '\n')
  } catch (error) {
    ffmpeg.kill()
    await finished
    throw error
  }
}

try {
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
    const page = await browser.newPage()
    page.on('pageerror', (error) => process.stderr.write(error.stack + '\n'))
    const port = server.httpServer.address().port
    await page.goto(
      `http://127.0.0.1:${port}/${entry}?width=${width}${prologue ? '&tour-opening=' + (v9 ? 'v9' : v8 ? 'v8' : v7 ? 'v7' : v6 ? 'v6' : v5 ? 'v5' : v4 ? 'v4' : v3 ? 'v3' : revision ? 'revision' : coda ? 'coda' : manga ? 'manga' : finale ? 'finale' : remix ? 'remix' : group ? 'groupe' : suite ? 'suite' : '1') : ''}`,
    )
    await page.waitForFunction(() => window.cleanersCinema, undefined, { timeout: 25000 })
    const { range, introExtension } = await page.evaluate(() => ({
      range: window.cleanersCinema.range,
      introExtension: window.cleanersCinema.introExtension,
    }))
    if (preview) {
      const marks = v9
        ? [
            9.08, 9.79, 10.04, 25.24, 25.57, 25.87, 30.79, 30.9584, 31.1667, 31.4167, 31.7084,
            34.58, 35.25, 35.58, 35.79, 35.9584, 37.4167, 37.6667, 38.42, 38.9584, 39.4584, 40.125,
            40.25, 40.4167, 45.625, 46, 46.5, 47.0, 47.4, 48.5, 49.75, 49.9584, 50.125, 50.4584,
            50.625, 51.5,
          ]
        : v8
          ? [
              37.42, 37.875, 38.42, 38.5, 38.625, 38.75, 38.8334, 38.875, 38.9167, 38.9584, 39,
              39.0417, 39.0834, 39.1667, 39.25, 39.3334, 39.375, 39.625, 39.7917, 40.1667,
            ]
          : v7
            ? [
                37.42, 37.6, 37.82, 37.92, 38.05, 38.28, 38.53, 38.64, 38.77, 38.88, 39.05, 39.24,
                39.45, 39.59, 39.68, 39.77, 39.87, 40.04, 40.18, 40.24,
              ]
            : v6
              ? [
                  13.42, 13.65, 13.93, 14.19, 14.46, 14.77, 14.96, 15.26, 15.53, 15.86, 16.34, 16.6,
                  20.31, 20.63, 20.95, 21.27, 21.67, 24.41, 24.67, 24.83, 25.02, 25.29, 25.45,
                  25.64, 25.84, 26.08, 26.22, 26.58, 26.97, 27.33, 27.64, 37.46, 37.79, 38.12,
                  38.43, 38.76, 39.12, 39.49, 39.82, 40.12, 40.3,
                ]
              : v5
                ? [
                    7.73, 8.29, 8.82, 11.42, 12.39, 13.03, 13.42, 13.65, 13.93, 14.19, 14.46, 14.77,
                    14.96, 15.92, 16.51, 18.18, 19.03, 20.71, 21.6, 23.7, 24.14, 24.41, 24.67,
                    24.83, 25.02, 25.29, 25.45, 25.64, 25.84, 26.08, 26.81, 27.64, 37.46, 37.79,
                    38.12, 38.43, 38.76, 39.12, 39.49, 39.82, 40.12, 40.3,
                  ]
                : v4
                  ? [
                      13.34, 13.62, 13.96, 14.28, 14.61, 14.94, 15.92, 22.85, 23.13, 23.39, 23.6,
                      24.02, 24.33, 24.42, 24.66, 24.94, 25.22, 25.4, 25.67, 25.9, 26.1, 27.1,
                      37.42, 37.67, 37.95, 38.24, 38.52, 38.8, 39.05, 39.33, 39.65, 39.91, 40.12,
                      40.25, 50.83, 51.13, 52.74,
                    ]
                  : v3
                    ? [
                        1.13, 2.19, 3.78, 4.4, 6.28, 6.8, 8.5, 9.18, 9.29, 9.89, 10.45, 11.32,
                        11.75, 12.63, 14.33, 15.43, 17.5, 18.39, 19.87, 21.04, 22.68, 25.82, 28.27,
                        29.31, 30.12, 30.63, 31.7, 32.17, 35.9, 36.95, 38.1, 40.3, 41.27, 43.64,
                        45.4, 46.66, 47.15, 48.5, 49.62, 50.62, 51.08, 51.95, 52.75,
                      ]
                    : revision
                      ? [
                          2.167, 3.14, 3.93, 6.46, 8.33, 9.91, 10.63, 11.73, 12.63, 13.02, 13.67,
                          14.45, 15.58, 17.42, 18.39, 20.08, 22.55, 25.75, 28.27, 30.12, 31.7,
                          32.17, 32.7, 33.65, 34.55, 35.4, 35.9, 36.75, 36.958, 38.1, 40.3, 40.82,
                          41.27, 42.64, 43.64, 45.4, 47.15, 48.5, 50.62, 51.95, 52.75,
                        ]
                      : coda
                        ? [
                            43.02, 43.54, 44.12, 44.55, 45.18, 45.92, 46.66, 47.05, 47.68, 48.75,
                            49.45, 50.63, 51.13, 51.71, 52.75,
                          ]
                        : manga
                          ? [
                              3.15, 3.54, 4.03, 32.98, 33.52, 34.2, 34.62, 35.18, 35.82, 36.16,
                              36.52, 37.14, 37.56, 38.2, 38.9, 39.7, 41.02,
                            ]
                          : civils
                            ? [
                                8.14, 11.32, 12.32, 12.83, 15.26, 15.72, 16.2, 17.93, 18.45, 20.48,
                                21.1, 23.12, 23.67, 26.38, 27.01,
                              ]
                            : finale
                              ? [
                                  32.875, 33.23, 33.94, 34.65, 35.14, 36.03, 36.76, 37.31, 37.74,
                                  38.39, 38.75, 39.13, 39.72, 40.31, 41.28, 42.7,
                                ]
                              : remix
                                ? [
                                    9.4, 9.92, 10.36, 10.71, 13.5, 13.86, 14.31, 14.73, 24.53,
                                    25.02, 25.58, 26.06, 29.92, 30.23, 30.62, 31.02, 31.55, 32.31,
                                  ]
                                : group
                                  ? [
                                      22.875, 23.21, 23.56, 24.27, 25.15, 25.74, 26.5, 27.23, 27.91,
                                      28.59, 29.67, 30.74, 31.7, 32.57, 32.79,
                                    ]
                                  : suite
                                    ? [
                                        12.875, 13.2, 13.84, 14.66, 15.58, 16.4, 17.12, 17.86,
                                        18.59, 19.38, 20.48, 21.23, 22.05, 22.79,
                                      ]
                                    : prologue
                                      ? [
                                          10.12, 10.37, 10.62, 10.92, 11.16, 11.37, 11.6, 11.83,
                                          11.95, 12.19, 12.48, 12.72,
                                        ]
                                      : [
                                          2.28, 4.93, 8.0, 13.95, 16.3, 21.22, 24.5, 25.31, 31.83,
                                          43.76, 51.32,
                                        ]
      const files = await capture(page, marks)
      const version = previewName()
      await Promise.all(
        files.map((file, i) =>
          writeFile(path.join(os.tmpdir(), `power-cleaners-${version}-${i}.jpg`), file),
        ),
      )
    } else await encode(page, range, introExtension)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
  await Promise.all([rm(scratch, { recursive: true, force: true }), rm(temporary, { force: true })])
}
