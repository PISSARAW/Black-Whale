import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { lateTrackInputs, lateTrackLabels, lateTrackMix } from './power-cleaners-late-score.mjs'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(web, '../../output/sarasa')
const source = path.join(output, 'Mighty-Sweepin-Power-Cleaners-00-52.875-V10.mp4')
const final = path.join(output, 'Mighty-Sweepin-Power-Cleaners-V14-EN.mp4')
const scratch = await mkdtemp(path.join(os.tmpdir(), 'cleaners-projection-'))
const entry = 'demos/sarasa/power-cleaners/production/projection-coda.html'
const fps = 24
const insertAt = 51.875
const codaFrames = 328
const temporary = path.join(output, `.cleaners-projection-${process.pid}.mp4`)
const preview = process.argv.includes('--preview')

function processFor(args) {
  return spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', ...args], {
    stdio: ['pipe', 'ignore', 'inherit'],
  })
}

async function preparePlates() {
  const extract = processFor([
    '-ss',
    String(insertAt),
    '-i',
    source,
    '-an',
    '-frames:v',
    '24',
    '-q:v',
    '2',
    path.join(scratch, '%d.jpg'),
  ])
  if ((await once(extract, 'close'))[0] !== 0)
    throw new Error('Impossible de préparer les images projetées')
}

const server = await createServer({
  root: web,
  configFile: false,
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  logLevel: 'error',
  plugins: [
    {
      name: 'projection-frames',
      configureServer(vite) {
        vite.middlewares.use('/projection-frames', async (request, response) => {
          const match = /^\/([1-9]|1\d|2[0-4])\.jpg$/.exec(request.url ?? '')
          if (!match) {
            response.writeHead(404).end()
            return
          }
          try {
            const frame = await readFile(path.join(scratch, match[1] + '.jpg'))
            response.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(frame)
          } catch {
            response.writeHead(404).end()
          }
        })
      },
    },
  ],
  server: { host: '127.0.0.1', watch: null },
})

async function capture(page, marks) {
  return (
    await page.evaluate(
      (sequence) => sequence.map((frame) => window.cleanersCoda.jpeg(frame)),
      marks,
    )
  ).map((frame) => Buffer.from(frame, 'base64'))
}

const motor =
  'aevalsrc=0.014*sin(2*PI*86*t)*(0.84+0.16*sin(2*PI*12*t))+0.006*sin(2*PI*172*t):s=48000:d=14'
const stereo = 'aformat=sample_rates=48000:channel_layouts=stereo'
const tailAt = Math.round(insertAt * 1000)
const edit = [
  `[0:v]trim=end_frame=${insertAt * fps},setpts=PTS-STARTPTS[body]`,
  '[body][1:v]concat=n=2:v=1:a=0[v]',
  `[0:a]${stereo},asplit[dry][projection]`,
  '[dry]afade=t=out:st=51.98:d=0.69,apad[opening]',
  `[projection]atrim=start=${insertAt},asetpts=N/SR/TB,highpass=f=180,lowpass=f=3150,aecho=0.82:0.8:54|113:0.24|0.11,afade=t=in:st=0.12:d=0.69,volume=-3dB,adelay=${tailAt}:all=1[screen]`,
  `[2:a]highpass=f=225,lowpass=f=2230,volume='0.16+0.27*exp(-((t-1.42)/0.28)^2)+0.23*exp(-((t-2.27)/0.36)^2)':eval=frame,afade=t=in:d=0.82,afade=t=out:st=4.8:d=0.5,${stereo}[air]`,
  `[3:a]${stereo},afade=t=in:d=0.9,afade=t=out:st=4.83:d=0.35[fan]`,
  `aevalsrc=0.010*sin(2*PI*57*t)+0.004*sin(2*PI*114*t):s=48000:d=8,${stereo},afade=t=in:st=5.10:d=0.48,afade=t=out:st=7.20:d=0.80[undertone]`,
  `[air][fan][undertone]amix=inputs=3:duration=first:normalize=0,adelay=${tailAt}:all=1[room]`,
  ...lateTrackMix,
  `[opening][screen][room]${lateTrackLabels}amix=inputs=9:duration=first:normalize=0,asetpts=N/SR/TB[a]`,
].join(';')

async function render(page) {
  const encoder = processFor([
    '-i',
    source,
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-vcodec',
    'mjpeg',
    '-i',
    'pipe:0',
    '-f',
    'lavfi',
    '-i',
    'anoisesrc=color=pink:seed=165:d=14',
    '-f',
    'lavfi',
    '-i',
    motor,
    ...(await lateTrackInputs(scratch, output)),
    '-filter_complex',
    edit,
    '-map',
    '[v]',
    '-map',
    '[a]',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '17',
    '-r',
    String(fps),
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '256k',
    '-t',
    String(insertAt + codaFrames / fps),
    '-metadata',
    "title=Mighty Sweepin' Power Cleaners",
    '-metadata:s:a:0',
    'language=eng',
    '-movflags',
    '+faststart',
    temporary,
  ])
  const done = once(encoder, 'close')
  try {
    for (let cursor = 0; cursor < codaFrames; cursor += 8) {
      const frames = await capture(
        page,
        Array.from({ length: Math.min(8, codaFrames - cursor) }, (_, offset) => cursor + offset),
      )
      await new Promise((resolve, reject) =>
        encoder.stdin.write(Buffer.concat(frames), (error) => (error ? reject(error) : resolve())),
      )
      if (cursor % (2 * fps) === 0)
        process.stdout.write(`Rendu de la fin à ${(insertAt + cursor / fps).toFixed(3)} s\n`)
    }
    encoder.stdin.end()
    if ((await done)[0] !== 0) throw new Error('L’encodage du générique a échoué')
    await rename(temporary, final)
    process.stdout.write(final + '\n')
  } catch (error) {
    encoder.stdin.destroy()
    encoder.kill('SIGKILL')
    await done
    throw error
  }
}

try {
  await preparePlates()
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
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    const port = server.httpServer.address().port
    await page.goto(`http://127.0.0.1:${port}/${entry}`)
    await page.waitForFunction(() => window.cleanersCoda)
    if (preview) {
      const marks = [
        0, 31, 51, 53, 64, 74, 84, 89, 106, 119, 122, 123, 128, 144, 151, 182, 217, 231, 236, 250,
        262, 268, 274, 278, 282, 287, 296, 327,
      ]
      const frames = await capture(page, marks)
      await Promise.all(
        frames.map((frame, i) =>
          writeFile(path.join(os.tmpdir(), `power-cleaners-projection-${marks[i]}.jpg`), frame),
        ),
      )
    } else await render(page)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
  await Promise.all([rm(scratch, { recursive: true, force: true }), rm(temporary, { force: true })])
}
