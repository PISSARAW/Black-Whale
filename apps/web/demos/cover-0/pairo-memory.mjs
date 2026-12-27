import { build } from 'vite'
import { chromium } from 'playwright'
import fs from 'node:fs'
const [{ output }] = await build({
  configFile: false,
  resolve: { alias: { $lib: process.cwd() + '/../../src/lib' } },
  build: { write: false, lib: { entry: 'pairo-memory.ts', name: 'Cover', formats: ['iife'] } },
})
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage()
  p.on('pageerror', console.error)
  p.on('console', (m) => console.log(m.text().slice(0, 2000)))
  await p.setContent('<canvas width="720" height="1280"></canvas>')
  await p.evaluate(() => (window.exportCover = true))
  await p.addScriptTag({ content: output[0].code })
  await p.waitForFunction(() => window.done, null, { timeout: 15000 })
  const out = process.env.V + '/memory'
  if (!process.env.FULL) {
    for (const n of process.argv.slice(2).map(Number)) {
      const data = await p.evaluate((n) => {
        window.renderCover0(n)
        return document.querySelector('canvas').toDataURL('image/jpeg', 0.94).split(',')[1]
      }, n)
      fs.writeFileSync(process.env.V + '/' + n + '.jpg', Buffer.from(data, 'base64'))
    }
  } else {
    const video = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '24',
        '-c:v',
        'mjpeg',
        '-i',
        '-',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '16',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        out + '.next.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    const finished = once(video, 'close')
    for (let n = 0; n < 168; n++) {
      const data = await p.evaluate((n) => {
        window.renderCover0(n)
        return document.querySelector('canvas').toDataURL('image/jpeg', 0.965).split(',')[1]
      }, n)
      if (!video.stdin.write(Buffer.from(data, 'base64'))) await once(video.stdin, 'drain')
      if (n % 120 === 0) console.log(n)
    }
    video.stdin.end()
    if ((await finished)[0] !== 0) throw Error('Encodage')
    fs.renameSync(out + '.next.mp4', out + '.mp4')
  }
} finally {
  await browser.close()
}
import { spawn } from 'node:child_process'
import { once } from 'node:events'
