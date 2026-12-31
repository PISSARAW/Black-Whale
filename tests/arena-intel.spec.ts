import { expect, test } from 'playwright/test'

test('Arena intel starts empty and records visible activations during a duel', async ({
  page,
  isMobile,
}) => {
  test.slow()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const prefix = isMobile ? '/fr' : ''
  await page.goto(prefix + '/arena?play=1&terrain=tier-3-observation-deck&doctrine=counter')
  await page
    .getByRole('button', { name: isMobile ? 'Entrer dans l’arène' : 'Enter the arena' })
    .click()
  const button = page.locator('[data-intel-count]')
  const notes = page.locator('[data-arena-intel]')
  await expect(button).toHaveAttribute('data-intel-count', '0')
  await button.click()
  await expect(notes).toContainText(
    isMobile ? 'Aucune activation observée' : 'No activation observed',
  )
  await expect(notes).toBeInViewport({ ratio: 1 })
  const forecast = notes.getByRole('button', { name: isMobile ? /En mêlée/ : /In melee/ })
  await forecast.click()
  await expect(forecast).toHaveAttribute('aria-pressed', 'true')
  await button.click()
  await button.click()
  await expect(notes).toContainText(isMobile ? 'Hypothèse retenue' : 'Prediction saved')
  await notes.getByRole('button', { name: isMobile ? 'Reprendre' : 'Resume' }).click()
  await test.step('Verify the activation and the reading', async () => {
    if (isMobile) await page.locator('[data-arena-nen="gyo"]').tap()
    else await page.keyboard.press('v+i')
    await expect(button).toHaveAttribute('data-intel-count', /^[1-9]/, { timeout: 60000 })
    await button.click()
    await expect(notes).toContainText(isMobile ? 'Dernière activation' : 'Last activation')
    await expect(notes).toContainText(isMobile ? 'Mesure confirmée' : 'Confirmed reading')
    await expect(notes.locator('[data-test-result]')).toContainText(
      isMobile ? /Prévision (juste|démentie)/ : /(Correct prediction|Prediction disproved)/,
    )
    await expect(forecast).toHaveAttribute('aria-pressed', 'false')
    await notes.getByText(isMobile ? /Dernières observations/ : /Recent sightings/).click()
    await expect(notes.locator('time').first()).toBeVisible()
  })
  await notes.getByRole('button', { name: isMobile ? 'Reprendre' : 'Resume' }).click()
  await expect(notes).toHaveCount(0)
  expect(errors).toEqual([])
})
