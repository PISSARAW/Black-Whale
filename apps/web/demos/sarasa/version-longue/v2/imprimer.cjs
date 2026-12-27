const { chromium } = require('playwright')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    for (const name of ['E-konte-V2', 'Layouts-V2']) {
      const p = await b.newPage({ viewport: { width: 1250, height: 900 } })
      const target = path.resolve(__dirname, '../../../../../../output/sarasa/V2', name)
      await p.goto(pathToFileURL(target + '.html').href)
      assert.equal(
        await p.evaluate(() => Array.from(document.images).filter((x) => x.naturalWidth).length),
        52,
      )
      if (name === 'Layouts-V2') {
        await p.selectOption('select', 'C024B')
        await p.locator('input').last().uncheck()
        assert.equal(await p.locator('.marks').first().isVisible(), false)
        await p.locator('input').last().check()
      }
      await p.emulateMedia({ media: 'print' })
      const bad = await p.evaluate(() =>
        [...document.querySelectorAll('article,aside')]
          .filter((el) =>
            el.tagName === 'ARTICLE'
              ? el.scrollHeight > el.clientHeight + 1
              : el.offsetHeight > 450,
          )
          .map((x) => [x.id, x.offsetHeight, x.scrollHeight, x.innerText.slice(0, 40)]),
      )
      assert.deepEqual(bad, [])
      console.log(name, 'OK')
      await p.pdf({
        path: target + '.pdf',
        printBackground: true,
        preferCSSPageSize: true,
        outline: true,
      })
      await p.close()
    }
  } finally {
    await b.close()
  }
})()
