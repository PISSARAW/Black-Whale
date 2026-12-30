import { expect, test } from 'playwright/test'

const profile = '/theories/creators/oneeyedking-bbeebd45d150'

test('keeps Spanish search, chapter, saved topics and result anchors', async ({ page }) => {
  await page.goto('/es/theories')
  const workspace = page.locator('[data-edition-view="catalogue"][data-ready=true]')
  await expect(workspace).toBeVisible()
  await expect(workspace.getByRole('navigation', { name: 'Biblioteca' })).toHaveCount(1)
  const save = workspace.locator('.bw-library .save').first()
  await save.click()
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  await save.click()
  await workspace.locator('.bw-more').click()
  const form = page.locator('#register form[action="/es/theories#results"]')
  await expect(form).toBeInViewport()
  await form.locator('[name=q]').fill('Kurapika')
  await form.locator('[name=chapter]').fill('390')
  await form.locator('button').first().click()
  await expect(page).toHaveURL(/\/es\/theories\?.*q=Kurapika.*chapter=390.*#results$/)
  await expect(page.locator('#results')).toBeInViewport()
  await expect(page.locator('#results article').first()).toContainText('Kurapika')
  await expect(page.locator('#results a[href*="/es/theories/"]').first()).toHaveAttribute(
    'href',
    /chapter=390/,
  )
})

test('keeps votes, graph filters and swaps both sides of a permanent comparison', async ({
  page,
}) => {
  await page.goto('/it/theories/arena/silent-majority')
  const arena = page.locator('[data-edition-view="arena"][data-ready=true]')
  await expect(arena.getByRole('link', { name: 'Prossimo duello' })).toHaveCount(1)
  const sides = arena.locator('.challenger h3 a')
  await expect(sides).toHaveCount(2)
  const first = await sides.first().getAttribute('href')
  await arena.locator('.vote').first().click()
  await arena.locator('.decision button').click()
  await expect(arena.locator('.decision')).toHaveCount(0)
  await arena.locator('.bw-more').click()
  await expect(page.locator('#analysis')).toBeInViewport()
  await page.locator('#comparison .tools a[href="#graph"]').click()
  await expect(page.locator('#graph')).toBeInViewport()
  const filter = page.locator('#graph .filters button').nth(1)
  await filter.click()
  await expect(filter).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#comparison .tools a').first().click()
  await expect(page).toHaveURL(/\/it\/theories\/arena\?chapter=\d+&a=bw-\d+&b=bw-\d+$/)
  await expect(sides.last()).toHaveAttribute('href', first!)
  await expect(page.locator('#duel select[name=a]')).toHaveCount(1)
})

test('preserves the chapter, citations and language when switching creators', async ({
  page,
  request,
}) => {
  const path = '/ja' + profile
  await page.goto(path + '?chapter=404#qa-topics')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
  await expect(page.locator('#qa-topics')).toBeInViewport()
  await expect(page.locator('#publications article h2 a').first()).toHaveAttribute(
    'href',
    /\/ja\/theories\/.*\?chapter=404$/,
  )
  await expect(page.locator('#languages a[hreflang=es]')).toHaveAttribute(
    'href',
    '/es' + profile + '?chapter=404',
  )
  const source = await request.get(path + '/source.md?chapter=404')
  expect(source.ok()).toBe(true)
  expect(await source.text()).toContain('OneEyedKing')
  await expect(page.locator('.exhibition')).toHaveAttribute('data-state', /ready|fallback/)
  await page.getByRole('button', { name: '次の考察者' }).click()
  await expect(page.locator('h1')).not.toContainText('OneEyedKing')
  await expect(page).toHaveURL(/\/ja\/theories\/creators\/[^?]+\?chapter=404$/)
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://exploreblackwhale.com' + new URL(page.url()).pathname,
  )
})

test('serves the Arabic controls and creator sources without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/ar/theories?chapter=390#results')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('#results article').first()).toBeVisible()
    await expect(
      page.locator('#register form[action="/ar/theories#results"] [name=chapter]'),
    ).toHaveValue('390')
    await page.goto('/ar' + profile)
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('#publications article li a').first()).toHaveAttribute(
      'href',
      /^https:/,
    )
    await expect(page.locator('#qa-archive')).toBeVisible()
  } finally {
    await page.close()
  }
})

test('respects the spoiler cookie on profiles and their Markdown exports', async ({ request }) => {
  const hidden = '/es/theories/creators/dry-environment-3045-a73ff62f2310'
  const headers = { Cookie: 'userSpoilerLimit=399' }
  for (const suffix of ['', '/source.md']) {
    const response = await request.get(hidden + suffix + '?chapter=420', { headers })
    expect(response.status()).toBe(404)
  }
  const allowed = await request.get('/es' + profile + '?chapter=420', { headers })
  expect(allowed.ok()).toBe(true)
  expect(allowed.headers()['x-robots-tag']).toBe('noindex')
  expect(await allowed.text()).toContain('/es' + profile + '/source.md?chapter=399')
  expect((await request.get('/es' + profile + '?chapter=invalid')).status()).toBe(400)
})
