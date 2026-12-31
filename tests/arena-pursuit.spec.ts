import { openArenaMode } from './helpers/arena-menu'
import { expect, test } from 'playwright/test'

test('casino pursuit crosses a doorway in the same live duel', async ({ page, isMobile }) => {
  test.slow()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/fr/arena', { waitUntil: 'networkidle' })
  await openArenaMode(page, 'Combat libre')
  await page.getByRole('radio', { name: 'Poursuite · Casino VIP' }).check()
  const launch = page.getByRole('link', { name: 'Lancer le duel' })
  await expect(launch).toHaveAttribute('href', /terrain=tier-1-vip-casino-pursuit/)
  await launch.click()
  await page.getByRole('button', { name: 'Entrer dans l’arène' }).click()
  const panel = page.getByRole('complementary', { name: 'Poursuite' })
  await expect(panel).toHaveAttribute('data-room', 'tier-1-vip-casino', { timeout: 60000 })
  const exit = panel.getByRole('button', { name: /Coursive bâbord/ })
  if (isMobile) await exit.tap({ timeout: 20000 })
  else await exit.click({ timeout: 20000 })
  await expect(panel).toHaveAttribute('data-room', 'tier-1-c-port-corridor', { timeout: 40000 })
  await expect(panel.getByRole('button', { name: /Traverse arrière/ })).toBeVisible()
  await expect(page.locator('.match-rule strong')).toHaveText('0 — 0')
  await expect(page.locator('.combat-briefing')).toHaveCount(0)
  expect(errors).toEqual([])
})
