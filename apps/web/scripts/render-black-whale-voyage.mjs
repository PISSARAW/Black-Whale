import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(web, 'static', 'voyage')
const scratch = await mkdtemp(path.join(tmpdir(), 'black-whale-voyage-'))
const server = await createServer({
  configFile: false,
  root: web,
  cacheDir: path.join(scratch, 'vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  server: { host: '127.0.0.1', port: 0, fs: { allow: [path.resolve(web, '../..')] }, hmr: false },
  logLevel: 'error',
})

async function encode(page, { fps, frames }) {
  const target = path.join(scratch, 'black-whale-at-sea.mp4')
  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-an',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '22',
      '-movflags',
      '+faststart',
      target,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const finished = once(ffmpeg, 'close')
  ffmpeg.stdin.on('error', () => ffmpeg.kill())
  try {
    for (let frame = 0; frame < frames; frame++) {
      const jpeg = await page.evaluate((index) => window.voyageCapture.jpeg(index), frame)
      if (frame === 0)
        await writeFile(path.join(scratch, 'black-whale-at-sea.jpg'), Buffer.from(jpeg, 'base64'))
      await new Promise((resolve, reject) => {
        ffmpeg.stdin.write(Buffer.from(jpeg, 'base64'), (err) => (err ? reject(err) : resolve()))
      })
    }
    ffmpeg.stdin.end()
    const [status] = await finished
    if (status !== 0) throw new Error(`FFmpeg exited with status ${status}`)
  } finally {
    if (ffmpeg.exitCode === null) ffmpeg.kill()
  }
}

let browser
try {
  await server.listen()
  browser = await chromium.launch({
    channel: 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage()
  const renderingErrors = []
  page.on('pageerror', (error) => renderingErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') renderingErrors.push(message.text())
  })
  function checkRender() {
    if (renderingErrors.length) throw new Error(renderingErrors.join('\n'))
  }
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/demos/black-whale-voyage/`)
  await page.waitForFunction(() => window.voyageCapture)
  const timing = await page.evaluate(() => ({
    fps: window.voyageCapture.fps,
    frames: window.voyageCapture.frames,
  }))
  await page.evaluate(() => window.voyageCapture.jpeg(0))
  checkRender()
  const preview = process.argv[2]
  if (preview) {
    const seconds = Number(process.argv[3] ?? 0)
    if (!Number.isFinite(seconds) || seconds < 0 || seconds >= timing.frames / timing.fps) {
      throw new Error('Preview time must be within the shot.')
    }
    const jpeg = await page.evaluate(
      (frame) => window.voyageCapture.jpeg(frame),
      Math.floor(seconds * timing.fps),
    )
    checkRender()
    await writeFile(preview, Buffer.from(jpeg, 'base64'))
  } else {
    await encode(page, timing)
    checkRender()
    await mkdir(output, { recursive: true })
    for (const file of ['black-whale-at-sea.mp4', 'black-whale-at-sea.jpg']) {
      await rename(path.join(scratch, file), path.join(output, file))
    }
  }
} finally {
  await browser?.close()
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
