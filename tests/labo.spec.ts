import { expect, test, type Page } from 'playwright/test'

async function pickTarget(page: Page, name: string) {
  const people = page.locator('.actionbar .soft')
  if (await people.isVisible()) await people.click()
  const roster = page.locator('.roster')
  await roster.getByRole('button', { name: 'Cible', exact: true }).click()
  await roster.getByRole('searchbox').fill(name)
  await roster.locator('.passenger').filter({ hasText: name }).first().click()
  const commit = page.locator('.ability-panel .commit button')
  await expect(commit).toContainText(name)
  await expect(commit).toBeEnabled()
}

test('revalidates changes, preserves French and shares an immutable simulation step', async ({
  page,
}) => {
  await page.goto('/fr/simulations')
  await page.locator('.gallery button[type=submit]').click()
  await expect(page.locator('.studio')).toHaveAttribute('aria-busy', 'false')
  await pickTarget(page, 'Kurapika')
  const before = new URL(page.url()).searchParams.get('target')
  await pickTarget(page, 'Tubeppa')
  const active = new URL(page.url())
  const id = active.searchParams.get('branch')!
  const target = active.searchParams.get('target')
  expect(target).toBeTruthy()
  expect(target).not.toBe(before)
  const sent = page.waitForRequest((r) => r.method() === 'POST' && r.url().includes('?/activate'))
  await page.locator('.ability-panel .commit button').click()
  const body = new URLSearchParams((await sent).postData()!)
  expect(body.get('targetId')).toBe(target)
  await expect(page.locator('.notice')).toBeVisible()
  await expect(page).toHaveURL(/\/fr\/simulations\?branch=/)
  await page.getByRole('button', { name: 'Enregistrer et partager' }).click()
  const share = await page.getByLabel('Lien de lecture').inputValue()
  expect(share).not.toContain(id)
  const replay = await page.request.get(share)
  expect(await replay.text()).not.toContain(id)
  await page.goto(share)
  await expect(page.locator('.branch-state')).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('form[action="?/activate"]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Étape précédente' }).click()
  await expect(page).toHaveURL(/step=/)
  await page.locator('.transport button[type=submit]').click()
  await expect(page).toHaveURL(/\?branch=/)
  expect(new URL(page.url()).searchParams.get('branch')).not.toBe(id)
  await page.locator('.mode').selectOption('compare')
  await page.locator('.compare .head select').selectOption(id)
  await expect(page.locator('.panes article')).toHaveCount(3)
  await expect(page.locator('.panes article').last()).toContainText('Tubeppa')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
})
