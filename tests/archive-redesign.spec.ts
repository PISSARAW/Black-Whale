import { expect, test } from 'playwright/test'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('Clash links a filtered roster to frame data and a preselected simulator', async ({
  page,
}) => {
  await page.goto('/fr/clash', { waitUntil: 'networkidle' })
  const roster = page.locator('main a[href^="/fr/clash/"]')
  const count = await roster.count()
  expect(count).toBeGreaterThan(1)
  const search = page.getByRole('searchbox', { name: 'Rechercher un combattant' })
  await search.fill('chaine divinatoire')
  await expect(roster).toHaveCount(1)
  await expect(roster).toHaveAttribute('href', '/fr/clash/kurapika')
  await search.fill('zzzzzz')
  await page.getByRole('button', { name: 'Effacer la recherche' }).click()
  await expect(roster).toHaveCount(count)
  await search.fill('kurapika')
  await roster.click()
  await expect(page.getByRole('heading', { name: 'Kurapika', exact: true })).toBeVisible()
  await expect(page.locator('main tbody tr').first()).toBeVisible()
  await expect(page.locator('main tbody tr').first().locator('td')).toHaveCount(6)
  await expect(page.locator('main a[href="/fr/abilities#compare"]')).toBeVisible()
  await expect(page.locator('#explore-heading')).toBeVisible()
  await page.getByRole('link', { name: /Simuler un échange/ }).click()
  await expect(page.locator('select[name="fighter"]')).toHaveValue('kurapika')
  await expect(page.locator('main a[href="/fr/clash/kurapika"]')).toBeVisible()
})

test('the reading limit hides case files and keeps only basic moves in Clash', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '369', url: baseURL! }])
  await page.goto('/investigation')
  await expect(page.getByText('No cases are available at this chapter.')).toBeVisible()
  await expect(page.locator('main a[href*="eleven-seconds"]')).toHaveCount(0)
  await page.goto('/clash')
  await expect(page.locator('main a[href="/clash/kurapika"]')).toBeVisible()
  await expect(page.locator('main .fighter-photo')).toHaveCount(0)
  await page.locator('main a[href="/clash/kurapika"]').click()
  await expect(page.getByText('Your chapter limit shows only basic inputs.')).toBeVisible()
  await expect(page.locator('main tbody tr').first().locator('td')).toHaveCount(5)
  await expect(page.locator('main')).not.toContainText('Dowsing Chain')
})

test('a saved case can be resumed from the localized case room', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'black-whale:investigation:portfolio',
      JSON.stringify({
        version: 2,
        preferredMode: '2d',
        cases: {
          'eleven-seconds': {
            caseId: 'eleven-seconds',
            status: 'in-progress',
            optionalEvidenceIds: [],
          },
        },
      }),
    )
  })
  await page.goto('/fr/investigation')
  await expect(page.getByText('En cours', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Reprendre/ })).toHaveAttribute(
    'href',
    '/fr/investigation/eleven-seconds',
  )
})

test('the contract preview follows the fields and invalid contracts cannot be shared', async ({
  page,
}) => {
  await page.goto('/hunt/editor')
  const share = page.locator('main a[href*="?contract="]')
  await expect(share).toBeVisible()
  const original = await share.getAttribute('href')
  await page.getByLabel('English title').fill('Hidden passage')
  await page.getByRole('spinbutton').fill('59')
  await expect(share).toHaveCount(0)
  await expect(page.locator('main [role="status"]')).toContainText('1,800')
  await page.getByRole('spinbutton').fill('300')
  await page.getByLabel('Lighting').selectOption('blackout')
  await page.getByLabel('Acoustics').selectOption('masked')
  await expect(page.getByRole('heading', { name: 'Hidden passage' })).toBeVisible()
  await expect(share).toHaveAttribute('href', /^\/hunt\?contract=.+/)
  expect(await share.getAttribute('href')).not.toBe(original)
})

test('mysteries share bookmarks and display options with the theory notebook', async ({ page }) => {
  await page.goto('/fr/mysteries?chapter=390', { waitUntil: 'networkidle' })
  const link = page.locator('main a[href="/fr/mysteries/silent-majority?chapter=390"]')
  await expect(link).toBeVisible()
  const save = page.getByRole('button', { name: /Favori .*Silent Majority/ })
  await save.click()
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Mode nuit' }).click()
  await page.getByRole('button', { name: 'La Traversée' }).click()
  await page.reload()
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Mode jour' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Hunter Earth', exact: true })).toBeVisible()
  await link.click()
  await expect(page).toHaveURL(/\/fr\/mysteries\/silent-majority\?chapter=390/)
})

test('the prediction report retains search, chapter recalculation and jump links', async ({
  page,
}) => {
  await page.goto('/theories/backtest?chapter=420', { waitUntil: 'networkidle' })
  await page.getByText('Inspect hypotheses and their tests').click()
  const search = page.getByPlaceholder('BW-024')
  await search.fill('zzzzzz')
  await expect(page.locator('details[open] [aria-live="polite"]')).toHaveText(/^0 \/ \d+/)
  await page.locator('main input[name="chapter"]').fill('390')
  await page.getByRole('button', { name: 'Recalculate' }).click()
  await expect(page).toHaveURL(/\/theories\/backtest\?chapter=390$/)
  await expect(page.getByRole('link', { name: 'Fan theories', exact: true })).toHaveAttribute(
    'href',
    '/theories?chapter=390',
  )
  await page.locator('main a[href="#pending"]').click()
  await expect(page.locator('#pending')).toBeInViewport()
})

for (const prefix of ['', '/fr']) {
  test(
    'the Earth guide opens the globe in the same language ' + (prefix || 'en'),
    async ({ page }) => {
      await page.goto(prefix + '/earth/guide')
      await expect(page.locator('main article h2')).toHaveCount(3)
      await expect(page.locator('main article a')).toHaveAttribute('href', prefix + '/earth')
    },
  )
}
