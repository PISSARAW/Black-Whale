import { expect, test } from 'playwright/test'

test.describe('Standalone Black Whale documents', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps the chapter index, directory, plain text and reading limit usable without scripts', async ({
    page,
    baseURL,
    browserName,
  }) => {
    const url = new URL('/fr/black-whale', baseURL)
    async function submit(selector: string) {
      const posted = page.waitForResponse('**/spoiler-limit')
      await page.locator(selector).click()
      const response = await posted
      expect(response.status()).toBe(303)
      // WebKit ignores Secure cookies on an HTTP IP. Apply the submitted preference in this fixture.
      if (browserName === 'webkit' && url.origin.startsWith('http://127.0.0.1:')) {
        const form = response.request().postDataJSON()
        if (form.intent === 'clear') await page.context().clearCookies({ name: 'userSpoilerLimit' })
        else
          await page
            .context()
            .addCookies([{ url: url.origin, name: 'userSpoilerLimit', value: form.chapter }])
        await page.reload()
      }
    }
    await page.goto(url.href)
    await expect(page.locator('[data-archive-view=voyage] h1')).toHaveCount(1)
    await page.locator('.directory summary').click()
    await expect(page.locator('.directory a').first()).toHaveAttribute(
      'href',
      /^\/fr\/characters\//,
    )
    await page.locator('.directory summary').click()
    await page.locator('.reading a[href="#ch-369"]').first().click()
    await expect(page.locator('#ch-369')).toBeInViewport()
    await expect(page.locator('#ch-369 [hreflang=fr]')).toHaveAttribute('href', '/fr/chapters/369')
    await page.locator('input[name=chapter]').fill('368')
    await submit('form button.ar-primary')
    await expect(page.locator('form [name=intent]')).toBeVisible()
    await expect(page.locator('#ch-369')).toHaveCount(0)
    await expect(page.locator('#ch-368')).toHaveCount(1)
    await page.locator('.tools a[href$=".txt"]').click()
    await expect(page).toHaveURL(url.href + '.txt')
    await expect(page.locator('body')).toContainText('#ch-368')
    await expect(page.locator('body')).not.toContainText('#ch-369')
    await page.goBack()
    await submit('form [name=intent]')
    await expect(page.locator('#ch-369')).toHaveCount(1)
  })

  test('opens the bilingual deck links, changes language and follows a relationship back to its chapter', async ({
    page,
  }) => {
    await page.goto('/tr/black-whale/map#tier-3')
    await expect(page.locator('#tier-3')).toBeInViewport()
    await page.locator('#tier-3 summary').click()
    await expect(page.locator('#tier-3 [hreflang=fr]')).toHaveAttribute(
      'href',
      '/fr/ship?tier=tier-3&location=t3-hospital',
    )
    await page.locator('.languages summary').click()
    await page.locator('.languages [hreflang=ar]').click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await page.locator('a[href="#relationships"]').click()
    await expect(page.locator('#relationships h2')).toBeInViewport()
    const chapter = page.locator('#relationships a[href^="/ar/black-whale#ch-"]').first()
    const href = await chapter.getAttribute('href')
    await chapter.click()
    await expect(page).toHaveURL(href!)
    await expect(page.locator(new URL(page.url()).hash)).toBeInViewport()
  })
})

test('recalculates the Hunter Earth scale and keeps links to the sources, translations and original', async ({
  page,
}) => {
  await page.goto('/fr/theories/hunter-earth?chapter=361#study-3')
  await expect(page.locator('#study-3')).toBeInViewport()
  const outputs = page.locator('.calc output')
  await expect(outputs).toHaveCount(4)
  const initial = await outputs.allTextContents()
  await page.locator('#width').press('End')
  await expect
    .poll(() => outputs.allTextContents())
    .toEqual(
      [1, 77.69 / 43, 501 / 43, 452 / 23].map((factor) =>
        new Intl.NumberFormat('fr', { maximumFractionDigits: 0 }).format(32000 * factor),
      ),
    )
  await page.locator('#reset').click()
  expect(await outputs.allTextContents()).toEqual(initial)
  await page.locator('a[href="#sources"]').click()
  await expect(page.locator('#sources')).toBeInViewport()
  await page.locator('.paper details summary').first().click()
  await expect(page.locator('.paper details li a').first()).toHaveAttribute('href', /^https:/)
  const original = await page.request.get(
    (await page.locator('a[href*="original=fr"]').getAttribute('href'))!,
  )
  expect(original.headers()['content-disposition']).toContain(
    'Hunter-Earth-Theorie-fondatrice.html',
  )
  await page.locator('.languages summary').click()
  await page.locator('.languages [hreflang=ja]').click()
  await expect(page).toHaveURL('/ja/theories/hunter-earth?chapter=361')
  await expect(page.locator('.paper')).not.toContainText('1 500 × 800 × 800 m')
})

test('keeps film, trailer, YouTube and chapter destinations distinct', async ({ page }) => {
  await page.goto('/fr/cinema/guides/succession-war')
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
  const films = page.locator('.films article')
  await expect(films.first()).toBeVisible()
  const first = page.locator('.films article').first()
  await expect(first.locator('.chapter')).toHaveAttribute('href', '/fr/chapters/351')
  await expect(first.locator('.still')).toHaveAttribute('href', '/fr/cinema/hisoka-vs-chrollo')
  await page.locator('nav.guides a[href$="/trailers"]').click()
  await expect(page.locator('nav.guides [aria-current=page]')).toHaveAttribute(
    'href',
    '/fr/cinema/guides/trailers',
  )
  // The local-only catalogue uses the film URL when its sole release is a trailer.
  const link = await first.locator('.still').getAttribute('href')
  expect(link).toMatch(/^\/fr\/cinema\/hisoka-vs-chrollo(?:\/trailer)?$/)
  await expect(first.locator('.watch a').first()).toHaveAttribute('href', link!)
  await expect(first.locator('h2 a')).toHaveAttribute('href', link!)
  await expect(page.locator('.guides .channel')).toHaveAttribute(
    'href',
    /^https:\/\/www.youtube.com\/channel\//,
  )
  await first.locator('.chapter').click()
  await expect(page).toHaveURL('/fr/timeline#chapter-351')
  await expect(page.locator('#chapter-351')).toBeInViewport()
})

test('keeps hidden rooms, films and chapters out of limited editions', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '350', url: baseURL! }])
  await page.goto('/cinema/guides/succession-war')
  await expect(page.locator('main .limit')).toContainText('350')
  await expect(page.locator('.films article, .guides .channel')).toHaveCount(0)
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
  await page.goto('/black-whale/map')
  await expect(page.locator('.decks img')).toHaveCount(0)
  await page.locator('#relationships a[href="/chapters/348"]').first().click()
  await expect(page).toHaveURL('/timeline#chapter-348')
  await expect(page.locator('#chapter-348')).toBeInViewport()
  await expect(page.locator('#chapter-351')).toHaveCount(0)
  expect((await page.request.get('/fr/chapters/351')).status()).toBe(404)
  expect((await page.request.get('/chapters/348?chapter=347')).status()).toBe(404)
  const article = await page.request.get('/theories/hunter-earth?chapter=420')
  expect(article.status()).toBe(404)
})
