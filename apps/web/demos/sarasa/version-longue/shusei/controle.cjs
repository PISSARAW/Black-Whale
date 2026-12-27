const { chromium } = require('playwright'),
  path = require('node:path')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 520, height: 293 } })
    for (const n of process.argv.slice(2)) {
      const file = path.resolve(
        __dirname,
        '../../../../../../output/sarasa/Shusei/dessins/' + n + '.svg',
      )
      await p.setContent(
        '<style>body{margin:0}img{width:100%}</style><img src="data:image/svg+xml;base64,' +
          require('fs').readFileSync(file).toString('base64') +
          '">',
      )
      await p.screenshot({ path: '/tmp/testsu' + n + '.png' })
    }
  } finally {
    await b.close()
  }
})()
