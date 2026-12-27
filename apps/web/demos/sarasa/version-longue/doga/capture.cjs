const { rows, src: _src, out } = require('./exposition.cjs'),
  { chromium } = require('playwright'),
  fs = require('fs'),
  z = require('zlib'),
  { PNG: _PNG } = require('pngjs'),
  { Potrace: _Potrace } = require('potrace'),
  _Bitmap = require('potrace/lib/types/Bitmap')
const lib = fs.readFileSync('../nigen/nettoyer.cjs', 'utf8')
const clean = eval(
  '(()=>{' +
    lib
      .slice(lib.indexOf('function trace'), lib.indexOf('function hands'))
      .replace("fs.readFileSync(src+'/dessins/'+n+'.png')", 'source')
      .replace(/const face=.*\n/, "const face=''\n") +
    ';return clean})()',
)
const finish = fs.readFileSync('../nigen/finitions.cjs', 'utf8')
const raccord = eval(
  '(()=>{' +
    finish
      .slice(finish.indexOf('function raccord'), finish.indexOf('for(const file'))
      .replace('}[n]', '}[n]') +
    ';return raccord})()',
)
const script = fs.readFileSync('../shusei/dessin.js', 'utf8')
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--disk-cache-size=1', '--disable-background-networking'],
  })
  try {
    for (const start of [60, 20, 0]) {
      const jobs = rows.filter(
        (r) =>
          r.etat === 'dessiné' &&
          r.n < 1584 &&
          r.n / 24 >= start &&
          r.n / 24 < start + 20 &&
          r.plan !== 'C018' &&
          r.plan !== 'C019' &&
          !fs.existsSync(out + '/dessins/' + r.n + '.gz'),
      )
      if (!jobs.length) continue
      const p = await browser.newPage()
      await p.route('**/meteor-city/opening.ts*', async (route) => {
        const res = await route.fetch()
        await route.fulfill({ response: res, body: (await res.text()) + '\n' + script })
      })
      await p.goto(
        (process.env.VITE_ORIGIN || 'http://127.0.0.1:3149') +
          '/demos/sarasa/meteor-city/opening.html?start=' +
          start +
          '&capture&width=1600',
      )
      await p.waitForFunction(() => window.paperKey)
      for (const { n, a, b } of jobs) {
        const png = await p.evaluate((i) => window.paperKey(i, 0, -1, 0).png, n)
        let svg = clean(n, Buffer.from(png, 'base64'))
        if (n >= 1525) {
          const w = {
            1525: [211, 165, 61, 68, 106, 115],
            1534: [207, 186, 74, 79, 122, 128],
            1541: [205, 201, 77, 79, 126, 129],
          }
          const u = (n - a) / (b - a),
            v = w[a].map((x, i) => x + (w[b][i] - x) * u)
          const ring = raccord(1525, svg).match(/<g id="finitions".*?<\/g><\/g>/)[0]
          svg = svg.replace(
            '</svg>',
            ring.replace(
              'translate(211 165)',
              'translate(' + v[0] + ' ' + v[1] + ') scale(' + v[2] / 61 + ' ' + v[3] / 68 + ')',
            ) + '</svg>',
          )
        }
        fs.writeFileSync(out + '/dessins/' + n + '.gz', z.gzipSync(svg))
      }
      console.log(start, jobs.length)
      await p.close()
    }
  } finally {
    await browser.close()
  }
})()
