import { expect, test, type Locator } from 'playwright/test'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

async function follow(link: Locator, touch: boolean) {
  await link.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(link).toBeInViewport()
  if (touch) await link.tap()
  else await link.click()
}

test('shows independent sources for the same fact and filters by observer', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/fr/timeline/parallel?chapter=409')
  await expect(page.locator('.sync-page')).toHaveAttribute('data-ready', 'true')
  await follow(page.getByRole('link', { name: 'Qui sait quoi' }), hasTouch)
  await expect(page).toHaveURL(/\/fr\/knowledge\?chapter=409$/)
  const hideout = page.locator('#knowledge-heil-ly-hideout-location')
  await expect(hideout.getByText('La Brigade fantôme', { exact: true })).toBeVisible()
  await expect(hideout.getByText('Borksen', { exact: true })).toBeVisible()
  await expect(hideout.getByText('Documenté dès le chapitre 400', { exact: true })).toBeVisible()
  await expect(hideout.getByText('Documenté dès le chapitre 409', { exact: true })).toBeVisible()
  await expect(
    hideout.getByText('Borksen situe la planque des Heil-Ly', { exact: true }),
  ).toBeVisible()
  await expect(
    hideout.getByRole('link', { name: 'Ouvrir le chapitre dans la chronologie' }),
  ).toHaveAttribute('href', '/fr/timeline?story=morena-borksen&chapter=409#chapter-409')
  await expect(page.getByRole('heading', { name: 'Ce que le lecteur apprend' })).toBeVisible()

  await follow(hideout.getByRole('link', { name: 'Borksen', exact: true }), hasTouch)
  await expect(page).toHaveURL(/[?&]actor=borksen(?:&|$)/)
  await expect(page.getByRole('combobox', { name: 'Observateur', exact: true })).toHaveValue(
    'borksen',
  )
  await expect(hideout.getByText('Borksen', { exact: true })).toBeVisible()
  await expect(hideout.getByText('La Brigade fantôme', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Ce que le lecteur apprend' })).toHaveCount(0)
})

test('filters actor choices, evidence links and reader disclosures from the server response', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '400', url: baseURL! }])
  for (const path of ['/knowledge', '/fr/knowledge', '/fr/knowledge/__data.json']) {
    const response = await page.request.get(`${path}?chapter=420&actor=borksen`)
    expect(response.ok()).toBe(true)
    const body = await response.text()
    expect(body).toContain('ch-400-the-phantom-troupe-confirms-the-hideout-is-on-tier-2')
    expect(body).not.toMatch(/ch-409-borksen|Borksen situe|ch-411-kurapika|value="borksen"/i)
  }

  await page.goto('/knowledge?chapter=420')
  await expect(page.getByRole('heading', { name: 'Knowledge graph' })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Last chapter read' })).toHaveValue('400')
  await expect(
    page.locator('#knowledge-heil-ly-hideout-location').getByText('Documented from chapter 400'),
  ).toBeVisible()
})
