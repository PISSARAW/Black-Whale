import { expect, test } from 'playwright/test'

test('quick play opens a beginner duel in the current locale', async ({ page, isMobile }) => {
  test.slow()
  await page.goto('/fr/arena')
  const launch = page.getByRole('link', { name: 'Jouer immédiatement' })
  await expect(launch).toBeInViewport()
  await expect(launch).toHaveAttribute('href', '/fr/arena?play=1&difficulty=initiate&quick=1')
  await launch.click()
  await expect(page.locator('.combat-briefing')).toHaveCount(0)
  const goal = page.locator('.arena-lesson')
  await expect(goal).toContainText('Place une touche', { timeout: 60000 })
  await expect(goal).not.toContainText('Ryu')
  await expect(page.locator('.match-rule strong')).toHaveText('0 — 0')
  await expect(page.locator('.enter-prompt')).toHaveCount(0)
  if (isMobile) await page.locator('[data-arena-action="rush"]').tap()
  else await page.keyboard.press('KeyF')
  await expect
    .poll(async () =>
      Number(await page.locator('[data-arena-distance]').getAttribute('data-arena-distance')),
    )
    .toBeLessThan(2.5)
  await page.keyboard.press('Escape')
  const resume = page.getByRole('button', { name: 'Recentrer et reprendre' })
  await expect(resume).toBeVisible()
  await resume.click()
  const canvas = page.locator('.arena-world canvas.cursor-crosshair').first()
  await canvas.dispatchEvent('webglcontextlost')
  await expect(page.getByRole('alertdialog')).toContainText('Vue interrompue')
  const score = page.locator('.match-rule strong')
  const frozen = await score.innerText()
  await page.waitForTimeout(1000)
  await expect(score).toHaveText(frozen)
  await resume.click()
  await expect(page.getByRole('button', { name: 'Recentrer la caméra' })).toBeVisible({
    timeout: 60000,
  })
  await expect(page.getByRole('alertdialog')).toHaveCount(0)
})

test('Foundations explains Ryu and accepts a zone selection', async ({ page, isMobile }) => {
  test.slow()
  await page.goto('/fr/arena?challenge=ryu')
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('.trial')).toContainText('RYU × 3')
  await expect(dialog.locator('.trial')).toContainText(isMobile ? 'Touche Ryu' : 'Maintiens')
  await dialog.getByRole('button').click()
  await expect(page.locator('.arena-lesson')).toContainText('IA en attente')
  if (isMobile) {
    await page.locator('.arena-action-dock button[aria-expanded]').tap()
    await page.locator('.ryu-card .zones button').first().tap()
    await expect(page.locator('.ryu-card')).toHaveCount(0)
  } else {
    await page.keyboard.down('v')
    await page.keyboard.press('u')
    await page.keyboard.up('v')
  }
  await expect(page.locator('.arena-lesson small')).toContainText('2/6')
})
