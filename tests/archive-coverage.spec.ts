import { expect, test, type Page } from 'playwright/test'

const path = '/fr/archive-coverage'
async function ready(page: Page) {
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
}

async function fits(page: Page) {
  await expect(page.locator('.coverage section:visible')).toHaveCount(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

for (const prefix of ['/fr', '']) {
  test('Coverage graph and four sections ' + (prefix || 'en'), async ({ page, hasTouch }) => {
    await page.goto(prefix + '/archive-coverage')
    await ready(page)
    const article = page.locator('.coverage')
    const plot = article.getByRole('slider')
    await expect(article.locator('.coverage-nav nav a')).toHaveCount(4)
    await expect(article.locator('.chapter-guide:visible')).toHaveAttribute(
      'href',
      prefix + '/chapters',
    )
    await expect(article.getByRole('progressbar')).toHaveCount(3)
    const total = Number(await article.getByRole('progressbar').nth(1).getAttribute('value'))
    const last = Number(await plot.getAttribute('max'))
    const first = Number(await plot.getAttribute('min'))
    await expect(article.locator('.column')).toHaveCount(last - first + 1)
    await expect(article.locator('.column span')).toHaveCount(total)
    await expect(article.locator('.chart-chapter a')).toHaveAttribute(
      'href',
      prefix + '/chapters/' + last,
    )
    await expect(article.locator('.vessel')).toHaveJSProperty('complete', true)
    await fits(page)
    await article.locator('.citations summary').click()
    await expect(article.locator('.citations a').first()).toHaveAttribute(
      'href',
      new RegExp('^' + prefix + '/events/ch-' + last + '-'),
    )
    await article.locator('.chart-mode button').last().click()
    await expect(article.locator('.chart-heading h2')).toContainText(String(total))
    await article.locator('.chart-arrows button').first().click()
    await expect(plot).toHaveValue(String(last - 1))
    await plot.press('Home')
    await expect(plot).toHaveValue(String(first))
    await expect(article.locator('.chart-arrows button').first()).toBeDisabled()
    await expect(article.locator('.chart-chapter a')).toHaveCount(0)
    await expect(article.locator('.citations a').first()).toHaveAttribute(
      'href',
      new RegExp('/events/ch-' + first + '-'),
    )
    await plot.press('End')
    await article.locator('.chart-mode button').first().click()
    await plot.click({ position: { x: 4, y: 40 } })
    expect(Number(await plot.inputValue())).toBeLessThan(first + 4)
    const middle = Math.floor((first + last) / 2)
    const x = await plot.evaluate(
      (input, fraction) => input.clientWidth * fraction,
      (middle - first + 0.5) / (last - first + 1),
    )
    const position = { x, y: 40 }
    if (hasTouch) await plot.tap({ position })
    else await plot.click({ position })
    await expect(plot).toHaveValue(String(middle))
    await article.locator('.characters').click()
    await expect(page.locator('#coverage-world')).toHaveAttribute('aria-current', 'location')
    await article.locator('.fold:visible summary').first().click()
    await expect(article.locator('dl dt:visible')).toHaveCount(14)
    await expect(article.locator('table tbody tr')).toHaveCount(7)
    await expect(article.locator('table tbody td')).toHaveCount(14)
    await article.locator('.method summary').click()
    await expect(article.locator('.method p:visible')).toHaveCount(2)
    await fits(page)
    await page.locator('#coverage-index').click()
    const categories = article.locator('.categories button')
    await expect(categories).toHaveCount(7)
    const sum = await article.locator('.index-total strong').innerText()
    await categories.first().click()
    await expect(article.locator('.index-total strong')).toHaveText(
      await categories.first().locator('strong').innerText(),
    )
    await categories.first().click()
    await expect(article.locator('.index-total strong')).toHaveText(sum)
    await fits(page)
    await page.locator('#coverage-resources').click()
    await expect(article.locator('.resource-warning')).toBeVisible()
    await expect(
      article.locator('.resource-list a[target="_blank"][rel~="noreferrer"]'),
    ).toHaveCount(4)
    await article.locator('.resources summary').click()
    await expect(article.locator('.resource-list')).toBeHidden()
    await article.locator('.resources summary').click()
    await expect(article.locator('.resource-list')).toBeVisible()
    await expect(article.locator('footer a').last()).toHaveAttribute('href', prefix + '/about')
    await fits(page)
    await page.goBack()
    await expect(article.locator('.index-total')).toBeVisible()
  })
}

test('Coverage navigation survives language, history and reload', async ({ page }) => {
  await page.goto(path)
  await ready(page)
  await page.locator('#coverage-overview').press('ArrowRight')
  await expect(page.locator('#coverage-world')).toHaveAttribute('aria-current', 'location')
  await page.locator('#coverage-world').press('End')
  await expect(page.locator('#coverage-resources')).toBeFocused()
  await page.locator('.app-header .language-picker').click()
  await page.locator('#coverage-languages a[lang="en"]').click()
  await expect(page).toHaveURL(/\/archive-coverage\?section=resources$/)
  await expect(page.locator('.resource-warning')).toContainText('English-language')
  await page.reload()
  await expect(page.locator('.resource-list')).toBeVisible()
  await ready(page)
  await page.locator('#coverage-resources').press('Home')
  await expect(page.locator('.metrics')).toBeVisible()
})

test('Coverage keeps the selected chapter and controls across locale and history', async ({
  page,
}) => {
  await page.goto(path)
  await ready(page)
  const plot = page.locator('.plot input')
  const chapter = Number(await plot.getAttribute('max')) - 1
  await page.locator('.chart-arrows button').first().click()
  await page.locator('.chart-mode button').last().click()
  await page.locator('.citations summary').click()
  await page.locator('#coverage-world').click()
  await page.locator('.method summary').click()
  await page.locator('#coverage-index').click()
  await page.locator('.categories button').filter({ hasText: 'Lieux' }).click()
  await expect(page.locator('.index-total')).toContainText('Lieux')
  await page.locator('.app-header .language-picker').click()
  await page.locator('#coverage-languages a[lang="en"]').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.index-total')).toContainText('Places')
  await page.locator('#coverage-overview').click()
  await expect(plot).toHaveValue(String(chapter))
  const record = page.locator('.chart-chapter a')
  await expect(record).toContainText('Chapter ' + chapter)
  await expect(page.locator('.citations a').first()).toBeVisible()
  await record.click()
  await expect(page).toHaveURL(new RegExp('/chapters/' + chapter + '$'))
  await page.goBack()
  await expect(plot).toHaveValue(String(chapter))
  await expect(page.locator('.chart-mode button').last()).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.citations a').first()).toBeVisible()
  await page.locator('#coverage-world').click()
  await expect(page.locator('.method p:visible')).toHaveCount(2)
})

test('Coverage filters citations on the server', async ({ page, baseURL }) => {
  await page.context().addCookies([{ url: baseURL!, name: 'userSpoilerLimit', value: '393' }])
  const response = await page.goto(path)
  expect(response?.headers()['cache-control']).toContain('no-store')
  expect(await response!.text()).not.toMatch(
    /ch-393-bonolenov-kills-lynch|ch-392-lynch-exposes-the-false-hisoka|ch-420-/,
  )
  await expect(page.locator('.event-chart input')).toHaveAttribute('max', '393')
  await ready(page)
  await page.locator('.citations summary').click()
  await expect(page.locator('.citations')).toContainText('Fiche masquée')
})

test('Coverage keeps resources before the archive and applies the first chapter', async ({
  page,
  baseURL,
}) => {
  // SvelteKit issues Secure cookies for numeric hosts. WebKit only sends them
  // over HTTPS, so use the framework's localhost exception on the dev server.
  const target = new URL(path, baseURL)
  if (target.hostname === '127.0.0.1' && target.protocol === 'http:') target.hostname = 'localhost'
  await page.context().addCookies([{ url: target.origin, name: 'userSpoilerLimit', value: '339' }])
  await page.goto(target.href)
  await ready(page)
  await expect(page.locator('.coverage')).toContainText('Aucun chapitre')
  await page.locator('.edit-limit').click()
  await expect(page.locator('.app-header .spoiler-filter form')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('#coverage-resources').click()
  await expect(page.locator('.resource-list a:visible')).toHaveCount(4)
  await page.locator('.app-header .spoiler-filter summary').click()
  const form = page.locator('.app-header .spoiler-filter form')
  await form.locator('input[name="chapter"]').fill('340')
  await Promise.all([
    page.waitForResponse(
      (r) => r.url().endsWith('/spoiler-limit') && r.request().method() === 'POST',
    ),
    form.locator('[value="apply"]').click(),
  ])
  await expect(page.locator('.app-header .filter-state')).toHaveText('Ch. 340')
  await ready(page)
  await expect(page.locator('.resource-list')).toBeVisible()
  await page.locator('#coverage-overview').click()
  await expect(page.locator('.column')).toHaveCount(1)
  await expect(page.locator('.metrics h2')).toHaveText('Chapitre 340')
  await page.locator('#coverage-world').click()
  await expect(page.locator('.coverage section:visible')).toContainText('Aucune scène')
})

test.describe('Coverage without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('all the source sections still render on the server', async ({ page }) => {
    await page.goto(path)
    for (const id of ['index', 'world', 'resources', 'overview']) {
      await page.locator('#coverage-' + id).click()
      await expect(page.locator('#coverage-' + id)).toHaveAttribute('aria-current', 'location')
      await fits(page)
    }
  })
})

test('Coverage header retains the application menu, search and Nen', async ({ page }) => {
  await page.goto(path)
  await ready(page)
  await page.locator('.app-header .menu-toggle').click()
  await expect(page.locator('.apps a[href="/fr/earth"]')).toBeVisible()
  await page.locator('.menu-search').click()
  await expect(page.locator('#site-navigation-dialog input').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('.app-header .nen-toggle').click()
  await expect(page.locator('dialog.hatsu-picker')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.hatsu-picker')).toBeHidden()
})
