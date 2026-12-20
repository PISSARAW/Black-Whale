import { expect, test } from 'playwright/test'

test('solo career restores an older local profile after a reload and links to trials', async ({
  page,
}) => {
  await page.goto('/fr/arena')
  await page.evaluate(() => {
    const mastery = Object.fromEntries(
      ['ten', 'zetsu', 'ren', 'gyo', 'in', 'ken', 'ko', 'ryu', 'hatsu'].map((key) => [key, 0]),
    )
    localStorage.setItem(
      'black-whale:arena-profile-v3',
      JSON.stringify({
        version: 1,
        bouts: 10,
        wins: 4,
        mastery,
        unlocked: ['initiation'],
        replayIds: [],
        bestGrades: {},
      }),
    )
  })
  await page.reload()
  const career = page.locator('details.career')
  await expect(career).toContainText('Niveau 2')
  await expect(career).toContainText('60/100 XP')
  await career.locator('summary').click()
  await expect(career.getByRole('link')).toHaveCount(4)
  await expect(career.getByRole('link', { name: /Capture/ })).toHaveAttribute(
    'href',
    /objective=capture/,
  )
  await expect(career).toContainText('Médailles · 0/4')
  await page.goto('/arena')
  await expect(career).toContainText('Level 2')
})
