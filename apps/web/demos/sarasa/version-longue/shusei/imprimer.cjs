const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
const outputPath = require('node:path').resolve(
  __dirname,
  '../../../../../../output/sarasa/Shusei/Shusei',
)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1250, height: 1000 } })
    p.setDefaultTimeout(120000)
    await p.goto(require('node:url').pathToFileURL(outputPath + '.html').href)
    await p.selectOption('select', 'C018')
    await p.locator('#C018 figure').first().click()
    assert(await p.locator('dialog').isVisible())
    await p.keyboard.press('Escape')
    await p.locator('input').check()
    assert(await p.locator('#C018 .base').first().isVisible())
    await p.locator('input').uncheck()
    await p.emulateMedia({ media: 'print' })
    console.log(
      await p.evaluate(() =>
        [...document.querySelectorAll('section')]
          .filter(
            (s) =>
              s.querySelector('footer').getBoundingClientRect().bottom >
                s.getBoundingClientRect().bottom - 5 ||
              [...s.querySelectorAll('img')].some((x) => !x.naturalWidth),
          )
          .map((s) => s.id),
      ),
    )
    await p.pdf({
      path: outputPath + '.pdf',
      printBackground: true,
      preferCSSPageSize: true,
      outline: true,
      timeout: 120000,
    })
  } finally {
    await b.close()
  }
})()
