import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(web, '../../output/sarasa')
const scenes = {
  opening: {
    range: '00-20s',
    title: 'Tokyoland',
    marks: [10, 70, 105, 166, 218, 283, 317, 374, 422, 475],
  },
  trap: {
    range: '20-40s',
    title: 'The trap at Tokyoland',
    marks: [0, 52, 94, 135, 192, 230, 268, 306, 357, 414, 438, 475],
  },
  chase: {
    range: '40-60s',
    title: 'The road to Graffino’s hideout',
    marks: [0, 25, 62, 114, 149, 196, 245, 274, 313, 353, 407, 462],
  },
  cliff: {
    range: '60-80s',
    title: 'At the foot of the cliff',
    marks: [0, 40, 77, 104, 151, 196, 254, 311, 358, 414, 461],
  },
  reveal: {
    range: '80-100s',
    title: 'Ganguro’s makeup',
    marks: [0, 44, 80, 119, 170, 212, 264, 309, 368, 412, 449, 473],
  },
  return: {
    range: '100-120s',
    title: 'Pink breaks the spell',
    marks: [0, 43, 82, 124, 152, 187, 241, 284, 340, 378, 405, 441, 470],
  },
  assemble: {
    range: '120-140s',
    title: 'Ready to combine their Clean Powers',
    marks: [0, 44, 80, 107, 141, 168, 206, 259, 322, 354, 398, 437, 473],
  },
  fusion: {
    range: '140-160s',
    title: 'Clean Sweep',
    marks: [0, 31, 57, 91, 128, 164, 196, 220, 259, 288, 335, 391, 469],
  },
  applause: {
    range: '160-180s',
    title: 'Applause at the screening',
    marks: [0, 36, 76, 99, 138, 171, 209, 250, 286, 322, 360, 419, 467],
  },
}
const sceneName =
  Object.keys(scenes).find((name) => process.argv.includes(`--${name}`)) ?? 'opening'
const { range, title, marks } = scenes[sceneName]
const final = path.join(output, `Power-Cleaners-Tokyoland-${range}-Kokoro-EN.mp4`)
const scratch = await mkdtemp(path.join(os.tmpdir(), 'cleaners-tokyoland-'))
const temporary = path.join(output, `.tokyoland-${process.pid}.mp4`)
const entry = `demos/sarasa/power-cleaners/production/tokyoland.html?${sceneName}`
const fps = 24
const duration = 20
const frames = fps * duration
const previewArg = process.argv.indexOf('--preview')
const preview = previewArg < 0 ? null : path.resolve(process.argv[previewArg + 1])
const sharedPython = '/tmp/black-whale-level-zero-tts/env/bin/python'
const python = process.env.KOKORO_PYTHON ?? (existsSync(sharedPython) ? sharedPython : 'python3')

function sourceFile(name) {
  return path.join(scratch, name)
}

async function prepareAudio() {
  const sound = [path.join(web, 'scripts/power-cleaners-tokyoland-sound.py'), scratch]
  const synth = spawn(python, [...sound, `--${sceneName}`], {
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  if ((await once(synth, 'close'))[0] !== 0) throw new Error('Échec de la synthèse Kokoro')
  return JSON.parse(await readFile(sourceFile('mouths.json'), 'utf8'))
}

async function capture(page, marks) {
  const images = await page.evaluate(
    (sequence) => sequence.map((frame) => window.tokyoland.jpeg(frame)),
    marks,
  )
  return images.map((frame) => Buffer.from(frame, 'base64'))
}

async function renderPreview(page) {
  await mkdir(preview, { recursive: true })
  const stills = await capture(page, marks)
  await Promise.all(
    stills.map((frame, index) => writeFile(path.join(preview, `frame-${marks[index]}.jpg`), frame)),
  )
}

async function renderMovie(page) {
  await mkdir(output, { recursive: true })
  const encoder = spawn(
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
      '-i',
      sourceFile('sound.wav'),
      '-i',
      sourceFile('captions.srt'),
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-map',
      '2:s:0',
      '-t',
      String(duration),
      '-vf',
      'scale=in_range=full:out_range=tv,format=yuv420p',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '17',
      '-r',
      String(fps),
      '-color_range',
      'tv',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-c:s',
      'mov_text',
      '-metadata',
      `title=Mighty Sweepin' Power Cleaners – ${title}`,
      '-metadata:s:a:0',
      'language=eng',
      '-metadata:s:s:0',
      'language=eng',
      '-disposition:s:0',
      '0',
      '-movflags',
      '+faststart',
      temporary,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(encoder, 'close')
  try {
    for (let cursor = 0; cursor < frames; cursor += 8) {
      const marks = Array.from(
        { length: Math.min(8, frames - cursor) },
        (_, offset) => cursor + offset,
      )
      const batch = await capture(page, marks)
      await new Promise((resolve, reject) => {
        encoder.stdin.write(Buffer.concat(batch), (error) => (error ? reject(error) : resolve()))
      })
      if ((cursor + batch.length) % (4 * fps) === 0)
        process.stdout.write(`Rendu Tokyoland ${(cursor + batch.length) / fps}/${duration} s\n`)
    }
    encoder.stdin.end()
    if ((await done)[0] !== 0) throw new Error('Échec de l’encodage de Tokyoland')
    await rename(temporary, final)
    process.stdout.write(final + '\n')
  } catch (error) {
    encoder.stdin.destroy()
    encoder.kill()
    await done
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
  const [mouths] = await Promise.all([prepareAudio(), server.listen()])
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
    page.on('pageerror', (error) => process.stderr.write(`${error.stack}\n`))
    const port = server.httpServer.address().port
    await page.goto(`http://127.0.0.1:${port}/${entry}`)
    await page.waitForFunction(() => window.tokyoland)
    await page.evaluate((track) => window.tokyoland.load(track), mouths)
    if (preview) await renderPreview(page)
    else await renderMovie(page)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
  await Promise.all([rm(scratch, { recursive: true, force: true }), rm(temporary, { force: true })])
}
