import { expect, test } from 'playwright/test'
test('solo campaign and Arcade launch in French', async ({ page }) => {
  test.slow()
  await page.goto('/fr/arena', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Campagne', exact: true }).click()
  await expect(page.locator('.mode-option')).toHaveCount(20)
  await expect(page.locator('.mode-option.locked')).toHaveCount(19)
  await expect(page.getByText(/Termine Fondations/)).toBeVisible()
  await page.getByRole('button', { name: 'Arcade', exact: true }).click()
  await page.getByRole('combobox', { name: 'Ton combattant' }).selectOption('feitan')
  const link = page.getByRole('link', { name: /Lancer la série/ })
  await expect(link).toHaveAttribute('href', '/fr/arena?arcade=1&fighter=feitan')
  await link.click()
  await expect(page.locator('.briefing-goal')).toContainText('Arcade 1/5', { timeout: 60000 })
  await expect(page.locator('.briefing-goal')).toContainText('Phinks')
})
test('solo Arcade resumes from the local profile', async ({ page }) => {
  await page.addInitScript(() => {
    const mastery = Object.fromEntries(
      ['ten', 'zetsu', 'ren', 'gyo', 'in', 'ken', 'ko', 'ryu', 'hatsu'].map((key) => [key, 0]),
    )
    localStorage.setItem(
      'black-whale:arena-profile-v3',
      JSON.stringify({
        version: 1,
        mastery,
        unlocked: ['initiation'],
        replayIds: [],
        bouts: 2,
        wins: 2,
        bestGrades: {},
        arcade: { wins: 2, best: 3, crowns: 0, fighter: 'feitan' },
      }),
    )
  })
  await page.goto('/arena', { waitUntil: 'networkidle' })
  const arcade = page.getByRole('button', { name: 'Arcade', exact: true })
  await arcade.click()
  await expect(arcade).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('link', { name: /Resume/ })).toHaveAttribute(
    'href',
    '/arena?arcade=3&fighter=feitan',
  )
})

test('Arcade verdict offers the next opponent or a fresh run', async ({ page }) => {
  test.slow()
  await page.goto('/arena?arcade=1&fighter=feitan')
  await page.getByRole('button', { name: 'Enter the arena' }).click({ timeout: 60000 })
  await page.keyboard.press('KeyF')
  const verdict = page.locator('.verdict')
  for (let i = 0; i < 60 && !(await verdict.isVisible()); i++) {
    await page.keyboard.press('KeyJ')
    await page.waitForTimeout(420)
  }
  await expect(verdict).toBeVisible()
  const advance = verdict.locator('a.advance')
  await expect(advance).toBeVisible()
  const progress = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('black-whale:arena-profile-v3')!),
  )
  expect(progress.bouts).toBe(1)
  expect(progress.arcade.wins).toBe(progress.wins)
  await expect(advance).toHaveAttribute(
    'href',
    '/arena?arcade=' + (1 + progress.wins) + '&fighter=feitan',
  )
  await advance.click()
  await expect(page.locator('.briefing-goal')).toContainText(
    'Arcade ' + (1 + progress.wins) + '/5',
    { timeout: 60000 },
  )
})
