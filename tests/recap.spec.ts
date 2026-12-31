import { expect, test } from 'playwright/test'
test.use({ contextOptions: { reducedMotion: 'reduce' } })
test('plays the short cut, opens a scene, and keeps reading settings on return', async ({
  page,
}) => {
  await page.goto('/fr/recap')
  const stage = page.locator('.recap[data-ready=true]')
  await stage.locator('.watch').click()
  await expect(stage.locator('.scrub')).toContainText('0:30')
  await stage.getByRole('button', { name: 'Pause', exact: true }).click()
  await stage.getByRole('button', { name: 'Scène suivante' }).click()
  const title = await stage.locator('.feature h1').innerText()
  await stage.locator('.letters').click()
  const panel = stage.locator('dialog[open]')
  await panel.getByRole('button', { name: 'Agrandir le texte' }).click()
  await panel.getByRole('button', { name: 'Changer le papier' }).click()
  await expect(panel.locator('.reader')).toHaveClass(/day/)
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(stage.locator('.feature h1')).toHaveText(title)
  await stage.locator('.letters').click()
  await expect(panel.locator('.reader')).toHaveClass(/day/)
  await expect(panel.locator('.passage').first()).toHaveCSS('font-size', '19px')
})
test('compares chapters, follows a branch, and jumps to an actor from search', async ({
  page,
  isMobile,
}) => {
  await page.goto('/fr/recap?story=all&chapter=410')
  const stage = page.locator('.recap[data-ready=true]')
  const panel = stage.locator('dialog[open]')
  await stage.locator('.browse button').first().click()
  await panel.locator('[name=since]').selectOption('406')
  await panel.getByRole('button', { name: 'Conséquences' }).click()
  await expect(panel.locator('.report')).toContainText('Morena')
  await panel.getByRole('button', { name: 'Comparer' }).click()
  await expect(stage.locator('.gallery h2')).toContainText('406')
  await expect(stage.locator('.frame').first()).toContainText('407')
  if (isMobile) {
    await stage.getByRole('button', { name: 'Rechercher dans le récapitulatif' }).tap()
    await expect(stage.getByRole('searchbox')).toBeFocused()
  }
  await stage.getByRole('searchbox').fill('407 morena borksen')
  await stage.locator('.answers button').filter({ hasText: 'propose' }).first().click()
  await stage.locator('.connections').click()
  await panel.locator('.branches button').filter({ hasText: 'Croisement' }).click()
  await expect(panel.locator('.map-main')).toContainText('405')
  await page.keyboard.press('Escape')
  await stage.locator('.main-tool').click()
  await panel.getByRole('button', { name: 'Personnages' }).click()
  await panel.getByRole('searchbox').fill('Kurapika')
  await panel.locator('.choice').first().click()
  await expect(stage.locator('.gallery h2')).toContainText('Kurapika')
})
test('limits the local cinema and supports tier navigation on a phone', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '409', url: baseURL! }])
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/recap?chapter=420')
  const stage = page.locator('.recap[data-ready=true]')
  const panel = stage.locator('dialog[open]')
  await stage.locator('.main-tool').click()
  await panel.getByRole('button', { name: 'Cinéma' }).click()
  await expect(panel).not.toContainText('Le Jeu de Morena')
  await panel.locator('.movie').first().click()
  await expect(panel.locator('video')).toHaveAttribute('src', /hisoka-vs-chrollo.mp4/)
  await page.keyboard.press('Escape')
  await stage.locator('.main-tool').click()
  await panel.getByRole('button', { name: 'Ponts' }).click()
  await panel.getByRole('button', { name: 'Pont 1', exact: true }).click()
  await expect(stage.locator('.gallery h2')).toHaveText('Pont 1')
  await stage.getByRole('button', { name: 'Plein écran' }).click()
  await expect(stage).toHaveClass(/expanded/)
  await stage.getByRole('button', { name: 'Quitter le plein écran' }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})
