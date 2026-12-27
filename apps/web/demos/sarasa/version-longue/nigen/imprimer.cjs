const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
const outputPath = require('node:path').resolve(
  __dirname,
  '../../../../../../output/sarasa/Nigen/Nigen',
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
    await p.locator('dialog input').fill('75')
    assert.equal(await p.locator('dialog i').evaluate((el) => el.style.left), '75%')
    await p.keyboard.press('Escape')
    await p.locator('nav input').check()
    assert(await p.locator('#C018 .base').first().isVisible())
    await p.locator('nav input').uncheck()
    await p.emulateMedia({ media: 'print' })
    assert.deepEqual(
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
      [],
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
