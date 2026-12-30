import { expect, test, type Page } from 'playwright/test'
import { readFileSync } from 'node:fs'

const catalogue: { number: number; timeline: unknown[] }[] = JSON.parse(
  readFileSync(new URL('../data/chapters/chapters.json', import.meta.url), 'utf8'),
)
const voyage = catalogue.filter((c) => c.number >= 359)
const voyageNumbers = voyage.map((c) => c.number)
const sceneCount = voyage.reduce((sum, c) => sum + c.timeline.length, 0)

async function openGuide(page: Page) {
  await page.goto('/fr/chapters')
  await expect(page.locator('#cp-index.ready')).toBeVisible()
}

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test('the guide pages through the entire voyage with its original chapter links and scene counts', async ({
  page,
}) => {
  await openGuide(page)
  const guide = page.locator('.chapter-reader')
  await expect(guide.getByRole('heading', { level: 1 })).toHaveText('Guide des chapitres')
  await expect(guide.locator('.cp-shortcuts a')).toHaveCount(3)
  await expect(guide.locator('.cp-shortcuts svg')).toHaveCount(3)
  await expect(guide.locator('.cp-book')).toHaveJSProperty('complete', true)
  const viewport = page.viewportSize()!
  await page.setViewportSize({ width: 320, height: 740 })
  await fits(page)
  await page.setViewportSize(viewport)
  const pages = guide.getByLabel('Aller à la page')
  const rows = guide.locator('.cp-read')
  const numbers: number[] = []
  let scenes = 0
  for (let i = 0; i < Math.ceil(voyageNumbers.length / 6); i++) {
    if (i) await pages.selectOption(String(i))
    await expect(rows.first()).toHaveAttribute('href', '/fr/chapters/' + voyageNumbers[i * 6])
    await fits(page)
    const batch = await rows.evaluateAll((links) =>
      links.map((a) => ({
        number: Number(a.getAttribute('href')?.split('/').pop()),
        count: parseInt(a.querySelector('small')!.textContent!, 10),
      })),
    )
    numbers.push(...batch.map((c) => c.number))
    scenes += batch.reduce((sum, c) => sum + c.count, 0)
  }
  expect(numbers).toEqual(voyageNumbers)
  expect(scenes).toBe(sceneCount)
  await expect(guide.getByLabel('Page suivante')).toBeDisabled()
  await guide.getByLabel('Page précédente').click()
  await expect(pages).toHaveValue(String(Math.ceil(voyageNumbers.length / 6) - 2))
  await guide.locator('#cp-order').click()
  await expect(rows.first()).toHaveAttribute('href', '/fr/chapters/' + voyageNumbers.at(-1))
})

test('search, character filters and saved chapters work across the list and the reader', async ({
  page,
}) => {
  await openGuide(page)
  const rows = page.locator('.cp-read')
  const search = page.locator('#cp-q')
  await page.keyboard.press('/')
  await expect(search).toBeFocused()
  await search.fill('depart')
  await expect(rows.first()).toHaveAttribute('href', '/fr/chapters/359')
  await search.press('Escape')
  await expect(search).toHaveValue('')
  await page.getByLabel('Personnage cité').selectOption('gantai')
  await expect(rows).toHaveCount(2)
  await expect(page.locator('#cp-avatar img')).toHaveAttribute('src', /gantai.webp/)
  await search.fill('Chapitre 383')
  await expect(rows).toHaveCount(1)
  await page.locator('#cp-list .cp-mark').click()
  await search.press('Enter')
  await expect(page).toHaveURL(/\/fr\/chapters\/383$/)
  await expect(page.locator('.cp-refs .cp-mark')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.cp-breadcrumb a').first().click()
  await expect(search).toHaveValue('Chapitre 383')
  await expect(page.getByLabel('Personnage cité')).toHaveValue('gantai')
  await page.reload()
  await expect(page.locator('#cp-index.ready')).toBeVisible()
  await page.getByLabel('Marque-pages', { exact: true }).click()
  await expect(rows).toHaveCount(1)
  await expect(rows).toHaveAttribute('href', '/fr/chapters/383')
  await rows.click()
  await page.locator('.cp-refs .cp-mark').click()
  await page.goBack()
  await expect(page.locator('#cp-none')).toContainText('Aucun marque-page')
  await page.locator('#cp-none button').click()
  await search.fill('not-a-match-zz')
  await expect(page.locator('#cp-none')).toContainText('Aucun chapitre trouvé')
  await page.locator('#cp-empty').click()
  await expect(rows).toHaveCount(6)
  await fits(page)
})

test('a scene keeps its anchors, references, related resources and language switcher', async ({
  page,
}) => {
  await openGuide(page)
  await page.locator('#cp-q').fill('369')
  await page.locator('.cp-read[href$="/369"]').click()
  await page.locator('#scene-2 .cp-jump').click()
  await expect(page).toHaveURL(/\/fr\/chapters\/369#scene-2$/)
  await page.locator('.language-picker').click()
  await page.locator('#chapters-languages a[lang="en"]').click()
  await expect(page).toHaveURL(/\/chapters\/369#scene-2$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  const article = page.locator('#cp-detail')
  await expect(article.locator('.cp-breadcrumb a').last()).toHaveAttribute(
    'href',
    '/timeline#chapter-369',
  )
  await article.getByRole('button', { name: 'Cite', exact: true }).click()
  for (const key of ['text', 'markdown', 'html', 'wiki']) {
    await article.getByLabel('Citation format').selectOption(key)
    await expect(article.locator('textarea')).toHaveValue(
      new RegExp('/chapters/369.*utm_medium=' + key),
    )
  }
  await article.locator('.cp-citation button').click()
  await expect(article.locator('.cp-citation button')).toHaveText(/Copied|Text selected/)
  for (const group of await article.locator('details').all()) {
    await group.locator('summary').click()
    await expect(group.locator('a').first()).toBeVisible()
  }
  for (const path of [
    '/abilities/',
    '/events/',
    '/ship?eventId=',
    '/simulations?eventId=',
    '/questions/',
    '/theories/',
    'https://www.youtube.com/',
  ]) {
    await expect(article.locator('a[href^="' + path + '"]').first()).toBeVisible()
  }
  await fits(page)
  await article.locator('a[rel="next"]').click()
  await expect(page).toHaveURL(/\/chapters\/370$/)
  await page.keyboard.press('/')
  await expect(page.locator('#cp-q')).toBeFocused()
})

test('a lower limit returns to the guide without disclosing hidden chapters', async ({ page }) => {
  await openGuide(page)
  await page.locator('.cp-read').nth(1).click()
  await expect(page).toHaveURL(/\/fr\/chapters\/360$/)
  const filter = page.locator('.app-header .spoiler-filter')
  await filter.locator('summary').click()
  await filter.locator('[name=chapter]').fill('359')
  await filter.locator('[value=apply]').click()
  await expect(page).toHaveURL(/\/fr\/chapters$/)
  await expect(page.locator('#cp-index.ready .cp-read')).toHaveCount(1)
  await expect(page.locator('#cp-count')).toHaveText('1 chapitre')
  await page.locator('.cp-capped button').click()
  await filter.locator('[name=chapter]').fill('358')
  await filter.locator('[value=apply]').click()
  await expect(page.locator('#cp-none')).toContainText('limite de lecture')
  await page.locator('#cp-none button').click()
  await filter.locator('[value=clear]').click()
  await expect(page.locator('#cp-count')).toHaveText(voyageNumbers.length + ' chapitres')
})

test('chapter and scene links stay accessible without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await page.goto('/chapters')
    await expect(page.locator('#cp-list a:visible')).toHaveCount(voyageNumbers.length)
    await page.locator('.cp-read[href="/chapters/396"]').click()
    await expect(page.locator('.cp-breadcrumb a')).toHaveCount(1)
    await expect(page.locator('.cp-location').first()).toHaveText('Flashback')
    await page.locator('.citation summary').click()
    await expect(page.locator('.citation pre:visible')).toHaveCount(4)
  } finally {
    await page.close()
  }
})
