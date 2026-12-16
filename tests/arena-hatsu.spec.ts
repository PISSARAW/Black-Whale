import { expect, test } from 'playwright/test'
test('Chain Jail explains an invalid target before the first exchange', async ({ page }) => {
  test.slow()
  await page.goto('/fr/arena?play=1&difficulty=initiate&quick=1&fighter=kurapika&enemy=hisoka')
  await expect(page.locator('.arena-lesson')).toContainText('Place une touche', { timeout: 60000 })
  await page.keyboard.press('KeyL')
  await expect(page.locator('.nen-readout [role="status"]')).toBeVisible()
  await expect(page.locator('.nen-readout [role="status"]')).toContainText('Brigade')
  await expect(page.locator('.match-rule strong')).toHaveText('0 — 0')
})
