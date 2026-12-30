import { test, expect, type Page } from 'playwright/test'

async function openNews(page: Page, path = '/fr/news') {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  const news = page.locator('.news')
  await expect(news.locator('.df-head nav button').first()).toBeEnabled({ timeout: 60000 })
  return news
}
test('Hunter News is bilingual and the launcher opens the journal without requests to X', async ({
  page,
}) => {
  test.setTimeout(150000)
  const external: string[] = []
  page.on('request', (req) => {
    if (/(^|\.)(x|twitter)\.com$/.test(new URL(req.url()).hostname)) external.push(req.url())
  })
  for (const [prefix, width, heading] of [
    ['/fr', 390, 'Dernières infos'],
    ['', 1280, 'Latest news'],
  ] as const) {
    await page.setViewportSize({ width, height: 844 })
    const news = await openNews(page, prefix + '/news')
    await expect(news.getByRole('heading', { name: 'Hunter News', level: 1 })).toBeVisible()
    await expect(news.getByRole('heading', { name: heading })).toBeVisible()
    await expect(news.locator('.hn-foot a')).toHaveAttribute('href', prefix + '/discover/feed')
    await expect(news.locator('article')).toHaveCount(10)
    await expect(news.locator('.hn-lead img')).toHaveJSProperty('complete', true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    await page.locator('button.menu-toggle').click()
    const menu = page.locator('#site-navigation-dialog')
    await expect(menu).toBeVisible()
    await expect(
      menu.locator('nav[aria-label="Applications"] a[href="' + prefix + '/news"]'),
    ).toHaveText('Hunter News')
    await page.keyboard.press('Escape')
  }
  await page.goto('/alerts?scope=news')
  await expect(page.locator('main.hunter-alerts select')).toBeVisible()
  await expect(page.locator('main.hunter-alerts option[value="news"]')).toHaveCount(0)
  expect(external).toEqual([])
})

test('Reader opens a sourced story, copies its permalink, browses the dossier and tracks unread stories', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined })
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value: string) => {
          document.documentElement.dataset.copied = value
        },
      },
    })
  })
  const news = await openNews(page)
  const headline = await news.locator('.hn-lead h2').innerText()
  await news.locator('.hn-lead .hn-pill').click()
  await expect(page).toHaveURL(/\/fr\/news\?article=kana-39$/)
  await expect(news.locator('h1')).toHaveText(headline)
  await expect(news.locator('.hn-sources a').first()).toHaveAttribute(
    'href',
    'https://www.kana.fr/produit/hunter-x-hunter-t39/',
  )
  await expect(news.locator('.hn-sources a').first()).toHaveAttribute('rel', /noreferrer/)
  await news.locator('.hn-back .hn-share').click()
  await expect(page.locator('html')).toHaveAttribute('data-copied', page.url())
  await expect(news.getByText('Lien copié')).toBeVisible()
  await news.locator('.hn-back .hn-save').click()
  await news.locator('.hn-follow').click()
  await news.locator('.hn-related h3 a').first().click()
  await expect(page).toHaveURL(/article=jump-39$/)
  await expect(news.locator('.hn-mark')).toContainText('Marquer comme non lue')
  await news.locator('.hn-mark').click()
  await expect(news.locator('.hn-mark')).toHaveText('Marquer comme lue')
  await news.locator('.hn-back a').click()
  await expect(news.locator('.hn-lead')).toBeVisible()
  await page.reload()
  await news.getByRole('button', { name: 'Mes suivis', exact: true }).click()
  await expect(news.locator('article')).toHaveCount(4)
  await news.getByRole('button', { name: 'Non lues' }).click()
  await expect(news.locator('article')).toHaveCount(3)
  await expect(news.locator('article h3 a[href$="kana-39"]')).toHaveCount(0)
  await news.getByRole('button', { name: 'Favoris', exact: true }).click()
  await expect(news.locator('article')).toHaveCount(1)
  await expect(news.locator('article h3')).toHaveText(headline)
  await news.locator('article .hn-save').click()
  await expect(news.getByText('Aucun favori pour le moment')).toBeVisible()
})

test('Mobile search, sources, filters and history work with touch', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  })
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  try {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', {
        value: async (data: ShareData) => {
          document.documentElement.dataset.shared = data.url
        },
      })
    })
    const news = await openNews(page)
    await news.locator('.hn-lead .hn-share').tap()
    await expect(page.locator('html')).toHaveAttribute(
      'data-shared',
      page.url() + '?article=kana-39',
    )
    await news.getByRole('button', { name: 'Rechercher dans Hunter News' }).tap()
    await news.getByRole('searchbox').fill('togashi termine 430')
    await expect(news.locator('article')).toHaveCount(1)
    await news.locator('article h3 a').tap()
    await expect(news.locator('.hn-sources a')).toHaveCount(3)
    await page.goBack()
    await expect(news.getByRole('searchbox')).toHaveValue('togashi termine 430')
    await news.getByRole('button', { name: 'Effacer la recherche' }).tap()
    await news.locator('summary').tap()
    await news.locator('details').getByRole('button', { name: 'Kana', exact: true }).tap()
    await news.getByRole('button', { name: 'Voir mes suivis' }).tap()
    await expect(news.locator('article')).toHaveCount(3)
    await news.getByRole('button', { name: 'Manuscrit', exact: true }).tap()
    await expect(news.getByText('Aucune brève dans cette sélection')).toBeVisible()
    await news.getByRole('button', { name: 'Effacer les filtres' }).tap()
    await expect(news.locator('article')).toHaveCount(3)
    await news.getByRole('button', { name: 'Ne plus suivre Kana' }).tap()
    await expect(news.getByText('Quelles rubriques veux-tu suivre ?')).toBeVisible()
    expect(errors).toEqual([])
  } finally {
    await page.close()
  }
})

test('Article pages render both languages without needing client scripts', async ({ request }) => {
  for (const [path, title] of [
    ['/news', 'Volume 39 arrives in France'],
    ['/fr/news', 'Le tome 39 débarque en France'],
  ]) {
    const response = await request.get(path + '?article=kana-39')
    expect(response.ok()).toBeTruthy()
    const html = (await response.text()).split('<body')[1]
    expect(html).toContain(title)
    expect(html).toContain('class="hn-sources"')
    expect(html).toContain('https://www.kana.fr/produit/hunter-x-hunter-t39/')
  }
})
