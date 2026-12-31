import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { prepareCleanersReel } from './formation-395-cleaners-reel.mjs'

const web = fileURLToPath(new URL('../', import.meta.url))
const media = path.resolve(web, '../../output/sarasa')
const root = path.join(web, 'demos/sarasa')
const readPlan = async (name) =>
  JSON.parse(await readFile(path.join(root, 'version-longue', name), 'utf8'))
const additions = await readPlan('plans-40.json')
const retakes = existsSync(path.join(root, 'version-longue/retakes-40.json'))
  ? await readPlan('retakes-40.json')
  : {}
const plans = { ...additions, ...retakes }
const flags = process.argv.slice(2)
const output = process.env.METEOR_CINEMA_OUTPUT ?? path.join(media, 'cinema')
const stills = flags.includes('--stills')
const skip = flags.includes('--resume')
const picks = flags.filter((arg) => !arg.startsWith('--'))
const jobs = Number(process.env.METEOR_CINEMA_JOBS ?? 1)
const width = Number(process.env.METEOR_CINEMA_WIDTH ?? 960)
const scratch = await mkdtemp(path.join(os.tmpdir(), 'meteor-cinema-'))
let browser
const atlasCache = new Map()
const keys = picks.length ? picks : Object.keys(additions).filter((key) => !additions[key].existing)

async function atlasFor(key) {
  if (!key) return undefined
  if (!atlasCache.has(key)) {
    const destination = path.join(scratch, key)
    atlasCache.set(
      key,
      mkdir(destination).then(() =>
        prepareCleanersReel({
          sources: media,
          scratch: destination,
          [key]: true,
          useOrangeTake: key === 'orange',
        }),
      ),
    )
  }
  return atlasCache.get(key)
}

async function guideFor(plan, key) {
  if (!plan.mode) return null
  const destination = path.join(scratch, key + '.json')
  const fallback = '/tmp/black-whale-level-zero-tts/env/bin/python'
  const python = process.env.KOKORO_PYTHON ?? (existsSync(fallback) ? fallback : 'python3')
  const synthesis = spawn(
    python,
    [
      path.join(root, 'version-longue/cinema_mouth.py'),
      plan.mode,
      String(plan.native),
      destination,
    ],
    { stdio: 'inherit' },
  )
  assert.equal((await once(synthesis, 'close'))[0], 0, 'Could not produce retake lip sync')
  return JSON.parse(await readFile(destination, 'utf8'))
}

async function capture(page, plan, key) {
  const count = plan.count ?? plan.seconds * 24
  const first = plan.first ?? 0
  if (stills) {
    for (const fraction of [0.1, 0.34, 0.58, 0.82, 0.96]) {
      const n = Math.round(fraction * (count - 1))
      const image = await page.evaluate((index) => window.tour395.jpeg(index), first + n)
      await writeFile(path.join(output, key + '-' + n + '.jpg'), Buffer.from(image, 'base64'))
    }
    return
  }
  const encoder =
    process.platform === 'darwin'
      ? ['-c:v', 'h264_videotoolbox', '-b:v', '3300k', '-allow_sw', '0']
      : ['-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-threads:v', '3']
  const pending = path.join(output, '.' + key + '.mp4')
  const child = spawn(
    'ffmpeg',
    [
      '-nostdin',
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
      '-an',
      ...encoder,
      '-pix_fmt',
      'yuv420p',
      '-video_track_timescale',
      '24000',
      pending,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(child, 'close')
  child.stdin.on('error', () => {})
  try {
    for (let n = 0; n < count; n += 16) {
      const batch = Array.from({ length: Math.min(16, count - n) }, (_, i) => first + n + i)
      for (const image of await page.evaluate(
        (indices) => indices.map((index) => window.tour395.jpeg(index)),
        batch,
      )) {
        assert.equal(child.exitCode, null, 'Encoder stopped')
        if (!child.stdin.write(Buffer.from(image, 'base64'))) await once(child.stdin, 'drain')
      }
      if (n % 240 === 0) console.log(key, n + '/' + count)
    }
    child.stdin.end()
    assert.equal((await done)[0], 0, 'Encoding failed')
    await rename(pending, path.join(output, key + '.mp4'))
    console.log(key, 'ready')
  } finally {
    child.stdin.end()
    await done
    await rm(pending, { force: true })
  }
}

const server = await createServer({
  root: web,
  configFile: false,
  publicDir: false,
  cacheDir: path.join(scratch, 'vite'),
  resolve: { alias: { $lib: path.join(web, 'src/lib') } },
  optimizeDeps: {
    entries: [
      'demos/sarasa/meteor-city/transitions.html',
      'demos/sarasa/meteor-city/feature.html',
      'demos/sarasa/meteor-city/opening.html',
    ],
  },
  server: { host: '127.0.0.1', port: 0, watch: null },
  logLevel: 'error',
})
try {
  assert.ok(
    keys.every((key) => Object.hasOwn(plans, key) && !plans[key].existing),
    'Unknown or existing clip',
  )
  await mkdir(output, { recursive: true })
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ??
      (process.platform === 'darwin'
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  const queue = [...keys]
  function sceneRoute(plan, key) {
    return plan.mode === 'opening'
      ? 'opening.html?capture&start=' + plan.native
      : plan.mode === 'feature'
        ? 'feature.html?scene=' + plan.native
        : 'transitions.html?scene=' + key
  }
  async function worker() {
    const page = await browser.newPage({ viewport: { width, height: (width * 9) / 16 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    while (queue.length) {
      const key = queue.shift()
      if (skip && !stills && existsSync(path.join(output, key + '.mp4'))) continue
      errors.length = 0
      const plan = plans[key]
      const atlas = atlasFor(plan.atlas ?? (key === 'crt' ? 'orange' : null))
      const guide = guideFor(plan, key)
      const route = sceneRoute(plan, key)
      await page.goto(origin + '/demos/sarasa/meteor-city/' + route + '&width=' + width)
      await page.waitForFunction(() => window.tour395, undefined, { timeout: 35000 })
      if (await atlas)
        await page.evaluate((value) => window.tour395.cleanersAtlas(value), await atlas)
      if (await guide) await page.evaluate((value) => window.tour395.mouth(value), await guide)
      await capture(page, plan, key)
      assert.deepEqual(errors, [])
    }
    await page.close()
  }
  const completed = await Promise.allSettled(Array.from({ length: jobs }, worker))
  for (const result of completed) if (result.status === 'rejected') throw result.reason
} finally {
  await browser?.close()
  await server.close()
  await rm(scratch, { recursive: true, force: true })
}
