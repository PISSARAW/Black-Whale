import { expect, test } from 'playwright/test'

const languages = [
  {
    path: '/fr/about',
    prefix: '/fr',
    departure: 'Le Black Whale quitte le port de Kakin à midi.',
    firstDay: 'Le Black Whale quitte le port de Kakin à midi le premier jour.',
    label: 'Notre méthode',
  },
  {
    path: '/about',
    prefix: '',
    departure: 'The Black Whale leaves the port of Kakin at noon.',
    firstDay: 'The Black Whale leaves the port of Kakin at noon on the first day.',
    label: 'Our method',
  },
]

for (const { path, prefix, departure, firstDay, label } of languages) {
  test(`About sections and reading example (${path})`, async ({ page }) => {
    await page.goto(path)
    const article = page.getByRole('article')
    const tabs = article.locator('#about-sections')
    await expect(article.locator('h1')).toHaveText('Explore Black Whale')
    await expect(article.locator('.project')).toBeVisible()
    await expect(article.locator('.project')).toContainText('Ginks')
    await expect(article.locator('.kicker')).toHaveText(/340.*\d{3}/)
    await expect(article.locator('.credits')).toContainText('Yoshihiro Togashi')
    await expect(article.locator('.credits')).toContainText('Shueisha')
    await expect(tabs.getByRole('link')).toHaveCount(4)
    await expect(article.locator('.secondary')).toHaveAttribute('href', prefix + '/tour/sources')
    await expect(article.locator('.community')).toHaveAttribute('href', prefix + '/community')
    await expect(article.locator('a[rel~="me"]')).toHaveCount(3)
    await expect(article.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://exploreblackwhale.com' + path,
    )

    await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
    await article.getByRole('link', { name: label, exact: true }).click()
    await expect(article.locator('.method')).toBeVisible()
    await expect(tabs.locator('#about-method')).toBeFocused()
    await article.locator('summary').click()
    await expect(article.locator('details p')).toContainText(firstDay)
    await expect(article.locator('.drawing')).toBeVisible()
    await expect(article.locator('.method a')).toHaveAttribute('href', prefix + '/tour/sources')

    await tabs.locator('#about-spoilers').click()
    await expect(article.locator('.veiled')).toBeVisible()
    await article.getByRole('radio').last().check()
    await expect(article.locator('.reveal')).toHaveText(departure)
    await expect(article.locator('.reveal')).toBeVisible()
    await article.getByRole('radio').first().check()
    await expect(article.locator('.reveal')).toBeHidden()
    expect(
      (await page.context().cookies()).some((c) => c.name.startsWith('userSpoilerLimit')),
    ).toBe(false)

    await tabs.locator('#about-contribute').click()
    await expect(article.locator('.contribute .primary')).toHaveAttribute(
      'href',
      'https://github.com/PISSARAW/Black-Whale',
    )
    await expect(article.locator('.license')).toHaveCount(2)
    await expect(article.locator('.license').first()).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/4.0/',
    )
    await expect(article.locator('.license').last()).toHaveAttribute(
      'href',
      'https://opensource.org/license/mit',
    )
    await expect(article.locator('.contribute')).toContainText('CC BY 4.0')
    await expect(article.locator('.contribute')).toContainText('MIT')
    await expect(article.locator('.pane:visible')).toHaveCount(1)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
  })

  test(`About respects the real spoiler limit before rendering (${path})`, async ({
    page,
    baseURL,
  }) => {
    const route = path + '?section=spoilers'
    await page.context().addCookies([{ name: 'userSpoilerLimit', value: '358', url: baseURL! }])
    const response = await page.goto(route)
    expect(response?.status()).toBe(200)
    const body = await response!.text()
    expect(body).not.toContain(departure)
    expect(body).not.toContain(firstDay)
    const article = page.getByRole('article')
    await article.getByRole('radio').last().check()
    await expect(article.locator('.reveal')).toBeVisible()
    await expect(article.locator('.reveal')).toContainText('359')
    await expect(article).not.toContainText(departure)
    await expect(article).not.toContainText(firstDay)
    await page.context().addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
    expect(await (await page.request.get(route)).text()).toContain(departure)
  })
}

test('About keeps the active section across languages and keyboard navigation', async ({
  page,
}) => {
  await page.goto('/fr/about?section=method')
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
  await page.locator('.app-header .language-picker').click()
  await page.locator('#about-languages a[lang="en"]').click()
  await expect(page).toHaveURL(/^https?:\/\/[^/]+\/about\?section=method$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.about-page .method')).toBeVisible()
  // Locale links reload the document. The arrow-key enhancement needs the hydrated page.
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
  await page.locator('#about-method').press('ArrowRight')
  await expect(page.locator('#about-spoilers')).toHaveAttribute('aria-current', 'location')
  await page.locator('#about-spoilers').press('Home')
  await expect(page.locator('.about-page .project')).toBeVisible()
  await page.locator('#about-project').press('ArrowLeft')
  await expect(page.locator('#about-contribute')).toBeFocused()
  await expect(page.locator('.about-page .contribute')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.about-page .project')).toBeVisible()
  await page.goForward()
  await expect(page.locator('.about-page .contribute')).toBeVisible()
  await page.reload()
  await expect(page.locator('.about-page .contribute')).toBeVisible()
})

test('About shortcuts keep the original destinations alongside search and apps', async ({
  page,
}) => {
  await page.goto('/fr/about')
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
  await page.locator('.menu-toggle').click()
  const shortcuts = page.getByRole('navigation', { name: 'Accès rapides' })
  await expect(shortcuts).toBeVisible()
  await expect(shortcuts.getByRole('link')).toHaveCount(4)
  for (const href of [
    '/fr',
    '/fr/tour/sources',
    '/fr/community',
    'https://github.com/PISSARAW/Black-Whale',
  ]) {
    await expect(shortcuts.locator(`a[href="${href}"]`)).toBeVisible()
  }
  await expect(page.locator('.menu-search')).toBeVisible()
  await expect(page.locator('.apps a[href="/fr/earth"]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.menu-toggle')).toBeFocused()
})

test.describe('About without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the original editorial sections and sources remain reachable', async ({ page }) => {
    await page.goto('/fr/about')
    await page.locator('.intro .primary').press('Enter')
    await expect(page.locator('.about-page .method')).toBeVisible()
    await page.locator('.method summary').press('Enter')
    await expect(page.locator('.method details p')).toBeVisible()
    for (const id of ['spoilers', 'contribute', 'project', 'method']) {
      const link = page.locator('#about-' + id)
      await expect(link).toBeVisible()
      await link.press('Enter')
      await expect(link).toHaveAttribute('aria-current', 'location')
      await expect(page.locator('.about-page .' + id)).toBeVisible()
    }
    await expect(page.locator('.about-page .secondary')).toBeVisible()
  })
})
