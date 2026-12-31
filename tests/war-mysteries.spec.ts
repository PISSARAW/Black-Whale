import { expect, test } from 'playwright/test'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('follows a case link and tests the hideout against the retained evidence', async ({
  page,
}) => {
  await page.goto('/fr/war?view=cases&chapter=409#heil-ly')
  await expect(page.locator('.investigation[data-ready=true]')).toBeVisible()
  await expect(page.getByRole('heading', { name: /repaire des Heil-Ly/ })).toBeVisible()
  await page.getByRole('button', { name: 'Plan', exact: true }).click()
  const finding = page.locator('.plans article h3')
  await expect(finding).toContainText('Piste privilégiée')
  await page.getByRole('checkbox', { name: 'La vibration de la porte' }).uncheck()
  await expect(finding).toContainText('Indéterminé')
  await page.locator('.zone').filter({ hasText: '3101' }).click()
  await expect(finding).toContainText('Exclu')
})

test('keeps the evidence and the reader’s notebook within the selected chapter', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/war/mysteries?chapter=420')
  const ready = page.locator('.investigation[data-ready=true]')
  await expect(ready).toBeVisible()
  const notes = page.locator('.views button').filter({ hasText: 'Carnet' })
  await page.getByRole('button', { name: 'Tout retirer' }).click()
  await page.getByRole('checkbox', { name: /Quatre initiés/ }).check()
  await notes.click()
  await page.locator('.notebook textarea').fill('Revoir la liste des élèves.')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await page.reload()
  await expect(ready).toBeVisible()
  await notes.click()
  await expect(page.locator('.note-text')).toHaveText('Revoir la liste des élèves.')
  await expect(page.locator('.notebook .source')).toHaveCount(1)
  await page.locator('.basis select').selectOption('369')
  await expect(page.locator('.index-tab')).toHaveCount(1)
  await notes.click()
  await expect(page.locator('.note-text')).toHaveCount(0)
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390)
})

test('rotates the cutaway and follows a clue from search to the corresponding room', async ({
  page,
}) => {
  await page.goto('/fr/war/mysteries?chapter=420&case=silent')
  await expect(page.locator('.investigation[data-ready=true]')).toBeVisible()
  const orbit = page.getByRole('slider', { name: 'Faire pivoter la scène' })
  await orbit.press('ArrowRight')
  await expect(orbit).toHaveAttribute('aria-valuenow', '44')
  await page.getByRole('button', { name: 'Recentrer la scène' }).click()
  await expect(orbit).toHaveAttribute('aria-valuenow', '34')
  const search = page.getByRole('combobox', { name: 'Rechercher dans ce dossier' })
  await search.fill('myuhan')
  await search.press('Enter')
  await expect(page.locator('.scene-target')).toHaveText('Bain et WC')
  await expect(page.locator('.clue-stack .expanded')).toContainText('Bill')
  await page.locator('.scene-target').click()
  await expect(page.locator('.place option:checked')).toHaveText('Bain et WC')
  await page.locator('.views button').first().click()
  await page.locator('.room-targets [data-room$="-kitchen"]').click()
  await expect(page.locator('.place option:checked')).toHaveText('Cuisine')
})
