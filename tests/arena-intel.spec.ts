import { expect, test } from 'playwright/test'

test('Arena intel starts empty and records visible activations during a duel', async ({
  page,
  isMobile,
}) => {
  test.slow()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/arena?play=1&terrain=tier-3-observation-deck&doctrine=counter')
  await page.getByRole('button', { name: 'Enter the arena' }).click()
  const button = page.locator('[data-intel-count]')
  const notes = page.locator('[data-arena-intel]')
  await expect(button).toHaveAttribute('data-intel-count', '0')
  await button.click()
  await expect(notes).toContainText('No activation observed')
  await expect(notes).toBeInViewport({ ratio: 1 })
  await notes.getByRole('button', { name: 'Resume' }).click()
  if (isMobile) await page.locator('[data-arena-nen="gyo"]').tap()
  else await page.keyboard.press('v+i')
  await expect(button).toHaveAttribute('data-intel-count', /^[1-9]/, { timeout: 60000 })
  await button.click()
  await expect(notes).toContainText('Last activation')
  await expect(notes).toContainText('recovery')
  await notes.getByRole('button', { name: 'Resume' }).click()
  await expect(notes).toHaveCount(0)
  expect(errors).toEqual([])
})
