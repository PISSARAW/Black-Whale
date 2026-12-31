import { expect, test } from 'playwright/test'

const banquet = '/events/ch-359-the-inaugural-banquet-gathers-the-royal-family'
const revelation = '/events/ch-412-oito-reveals-that-the-baby-is-not-woble'

for (const locale of ['en', 'fr'] as const) {
  test(`chapter spoilers stay out of HTML and navigation (${locale})`, async ({
    page,
    baseURL,
  }) => {
    const prefix = locale === 'fr' ? '/fr' : ''
    const setCap = async (chapter: number) => {
      await page
        .context()
        .addCookies([{ name: 'userSpoilerLimit', value: String(chapter), url: baseURL! }])
    }

    await setCap(412)
    const disclosed = await page.request.get(`${prefix}${revelation}`)
    expect(disclosed.status()).toBe(200)
    expect(await disclosed.text()).toMatch(locale === 'fr' ? /son neveu/ : /her nephew/)

    await setCap(359)
    const bounded = await page.request.get(`${prefix}${banquet}`)
    expect(bounded.status()).toBe(200)
    expect(bounded.headers().vary?.toLowerCase()).toContain('cookie')
    expect(await bounded.text()).not.toMatch(/her nephew|son neveu|oito-nephew-fake-woble/i)
    expect((await page.request.get(`${prefix}${revelation}`)).status()).toBe(404)

    await page.goto(`${prefix}/timeline#chapter-359`, { waitUntil: 'networkidle' })
    await page.locator(`a[href="${prefix}${banquet}?from=timeline"]`).first().click()
    await expect(page).toHaveURL(
      (url) => url.pathname === prefix + banquet && url.searchParams.get('from') === 'timeline',
    )
    await expect(page.getByRole('main')).not.toContainText(/her nephew|son neveu/i)

    await setCap(0)
    expect((await page.request.get(`${prefix}${banquet}`)).status()).toBe(404)

    await page.context().clearCookies()
    expect((await page.request.get(`${prefix}${revelation}`)).status()).toBe(200)
  })
}

test('a later simulation disappears after lowering the reader cap', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'userSpoilerLimit', value: '420', url: baseURL! }])
  await page.goto('/simulations')
  const fork = page.locator('select[name="parentEventId"]')
  const laterEvent = fork.getByRole('option', { name: /\b420[.\s]/ }).first()
  await expect(laterEvent).toBeAttached()
  await fork.selectOption((await laterEvent.getAttribute('value')) ?? '')
  await page.getByRole('button', { name: 'Create branch' }).click()
  await expect(page).toHaveURL(/\?branch=/)
  const branchUrl = page.url()
  const branch = page.locator('.branch-state')
  await expect(branch).toBeVisible()

  await page.context().addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  const capped = await page.request.get(branchUrl)
  expect(capped.headers()['cache-control']).toBe('no-store')
  const html = await capped.text()
  expect(html).toContain('Unknown or hidden simulation branch.')
  expect(html).not.toMatch(/["']?chapterNumber["']?\s*:\s*420/)
  await page.reload()
  await expect(branch).toHaveCount(0)
  await expect(fork.getByText('420', { exact: false })).toHaveCount(0)

  await page.context().clearCookies()
  await page.reload()
  await expect(branch).toBeVisible()
})
