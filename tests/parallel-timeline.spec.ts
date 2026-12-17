import { expect, test } from 'playwright/test'

test.use({ reducedMotion: 'reduce' })

test('aligns the three storylines and links both sides of their documented crossings', async ({
  page,
}) => {
  await page.goto('/fr/recap?story=mafia-war&chapter=410')
  await page.getByRole('link', { name: 'Intrigues parallèles', exact: true }).click()
  await expect(page).toHaveURL(/\/fr\/timeline\/parallel\?chapter=410$/)

  const chapter371 = page.locator('#parallel-chapter-371')
  await expect(chapter371.getByText('Événements révélés dans le même chapitre')).toBeVisible()
  await expect(chapter371.locator('[data-story="nen-classes"]')).toBeVisible()
  await expect(chapter371.locator('[data-story="mafia-war"]')).toBeVisible()

  const chapter407 = page.locator('#parallel-chapter-407')
  await expect(chapter407.getByText('Croisement documenté', { exact: true })).toHaveCount(1)
  await chapter407
    .getByRole('link', { name: 'Chapitre 405 · Dogman et Sodom préparent leur recherche' })
    .click()
  await expect(page).toHaveURL(/#parallel-event-ch-405-dogman-abducts-borksen$/)

  await page
    .getByRole('navigation', { name: 'Croisements' })
    .getByRole('link', { name: 'Chapitre 410' })
    .click()
  await expect(page).toHaveURL(/#parallel-chapter-410$/)
  const chapter410 = page.locator('#parallel-chapter-410')
  await expect(chapter410.getByText('Croisement documenté', { exact: true })).toHaveCount(1)
  await expect(chapter410.locator('[data-story="morena-borksen"]')).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Cours de Nen Lire le récapitulatif' }),
  ).toHaveAttribute('href', '/fr/recap?story=nen-classes&chapter=410')
})

test('applies the reading limit to both HTML and navigation data on direct links', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '406', url: baseURL! }])

  for (const path of ['/fr/timeline/parallel', '/fr/timeline/parallel/__data.json']) {
    const response = await page.request.get(`${path}?chapter=420`)
    expect(response.ok()).toBe(true)
    const body = await response.text()
    expect(body).toContain('ch-405-dogman-abducts-borksen')
    expect(body).not.toMatch(
      /ch-407-morena-begins|ch-410-borksen-accepts|Croisement documenté\s*<\//i,
    )
  }

  await page.goto('/fr/timeline/parallel?chapter=420')
  await expect(page.getByRole('combobox', { name: 'Dernier chapitre lu' })).toHaveValue('406')
  await expect(page.locator('#parallel-chapter-407')).toHaveCount(0)

  await context.addCookies([{ name: 'userSpoilerLimit', value: '407', url: baseURL! }])
  await page.goto('/fr/timeline/parallel?chapter=420')
  await expect(page.getByText('Croisement documenté', { exact: true })).toHaveCount(1)
  await expect(page.locator('#parallel-chapter-410')).toHaveCount(0)
})

test('can set a chapter directly from the English parallel view', async ({ page }) => {
  await page.goto('/timeline')
  await page.getByRole('link', { name: 'Parallel storylines', exact: true }).click()
  const chapter = page.getByRole('combobox', { name: 'Last chapter read' })
  await expect(chapter).toHaveValue('367')
  await chapter.selectOption('371')
  await page.getByRole('button', { name: 'Show timeline' }).click()
  await expect(page.locator('#parallel-chapter-371')).toBeVisible()
  await expect(page.locator('#parallel-chapter-375')).toHaveCount(0)
})
