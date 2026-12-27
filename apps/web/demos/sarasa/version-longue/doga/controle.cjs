/* global playing, n, select, cuts, get */
const { rows, out, refs: _refs } = require('./exposition.cjs'),
  { chromium } = require('playwright'),
  { spawn } = require('child_process'),
  { once } = require('events'),
  assert = require('assert'),
  _fs = require('fs')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1200, height: 840 } })
    p.on('pageerror', console.error)
    await p.goto(require('url').pathToFileURL(out + '/Doga.html').href)
    await p.waitForSelector('img:visible')
    await p.click('#next')
    await p.click('#go')
    await p.waitForFunction(() => !playing && n === 1760)
    await p.evaluate(() => select(cuts[4]))
    assert(await p.isDisabled('#go'))
    await p.check('#filter')
    assert.equal(await p.locator('#list button').count(), 5)
    const enc = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '24',
        '-i',
        '-',
        '-an',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '15',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        out + '/Inserts.mp4',
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    let last = -1,
      buf
    for (const r of rows.filter((r) => r.done)) {
      if (r.source !== last) {
        const data = await p.evaluate(async (i) => {
          const im = new Image()
          im.src = await get(i)
          await im.decode()
          const c = document.createElement('canvas')
          c.width = 1280
          c.height = 720
          c.getContext('2d').drawImage(im, 0, 0, 1280, 720)
          return c.toDataURL().split(',')[1]
        }, r.source)
        buf = Buffer.from(data, 'base64')
        last = r.source
      }
      if (!enc.stdin.write(buf)) await once(enc.stdin, 'drain')
    }
    enc.stdin.end()
    assert.equal((await once(enc, 'close'))[0], 0)
  } finally {
    await b.close()
  }
})()
