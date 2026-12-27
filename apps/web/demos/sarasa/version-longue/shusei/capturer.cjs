const { chromium } = require('playwright'),
  fs = require('node:fs'),
  path = require('node:path')
const out = path.resolve(__dirname, '../../../../../../output/sarasa/Shusei/dessins')
fs.mkdirSync(out, { recursive: true })
const args = process.argv.slice(2).map(Number)
const keys = args.length
  ? args
  : fs
      .readFileSync(__dirname + '/../genga-v1/cles.txt', 'utf8')
      .trim()
      .split('\n')
      .flatMap((l) =>
        l
          .split('|')
          .slice(1)
          .map((s) => Number(s.split(' ')[0])),
      )
const voices = fs
  .readFileSync(path.resolve(out, '../../V2/Voix-V2.md'), 'utf8')
  .split('\n')
  .filter((l) => /^\| \d/.test(l))
  .map((l) => {
    const [, _no, _key, period, role] = l.split('|').map((s) => s.trim())
    const [a, b] = period
      .split(' – ')
      .map((t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3).replace(',', '.')))
    return { a, b, voice: ['Franklin', 'Sharl', 'Kuroro', 'Uvô', 'Phinks'].indexOf(role) }
  })
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    for (const start of [0, 20, 40, 60, 80]) {
      const local = keys.filter(
        (i) =>
          !((i >= 1096 && i < 1120) || (i >= 1727 && i < 1761) || (i >= 2023 && i < 2084)) &&
          Math.floor(i / 480) * 20 === start &&
          (args.length || !fs.existsSync(out + '/' + i + '.png')),
      )
      if (!local.length) continue
      const p = await browser.newPage()
      p.on('pageerror', console.error)
      await p.route('**/meteor-city/opening.ts*', async (route) => {
        const res = await route.fetch()
        await route.fulfill({
          response: res,
          body: (await res.text()) + '\n' + fs.readFileSync(__dirname + '/dessin.js', 'utf8'),
        })
      })
      await p.goto(
        (process.env.VITE_ORIGIN || 'http://127.0.0.1:3149') +
          '/demos/sarasa/meteor-city/opening.html?start=' +
          start +
          '&capture&width=1600',
      )
      await p.waitForFunction(() => window.paperKey)
      for (const i of local) {
        const voice = voices.find((v) => i / 24 >= v.a && i / 24 < v.b)?.voice ?? -1
        const data = await p.evaluate(
          (a) => window.paperKey(...a),
          [i, 0.32 + 0.33 * Math.abs(Math.sin(i * 0.48)), voice, i >= 1584 && i < 1674 ? -1.15 : 0],
        )
        fs.writeFileSync(out + '/' + i + '.png', Buffer.from(data.png, 'base64'))
        fs.writeFileSync(out + '/' + i + '.json', JSON.stringify(data.info))
      }
      console.log(start, local.length)
      await p.close()
    }
  } finally {
    await browser.close()
  }
})()
